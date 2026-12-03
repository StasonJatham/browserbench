#!/usr/bin/env python3
"""Browserr visits via its Python SDK. One-shot prints one JSON line; --daemon keeps
the engine warm and answers one JSON line per request."""
import argparse
import hashlib
import json
import os
import struct
import sys
import time
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "browsers", "browserr"))
from driver import Driver, EngineDeadError, EvalError  # noqa: E402

PAGE_EXPR = r"""
JSON.stringify((() => {
  const out = {
    title: document.title, url: location.href, ready_state: document.readyState,
    ua: navigator.userAgent,
    elements: document.querySelectorAll('*').length,
    scripts: document.querySelectorAll('script').length,
    images: document.querySelectorAll('img').length,
    links: document.querySelectorAll('a').length,
    text_chars: (document.body && document.body.innerText || '').length,
    html_bytes: (document.documentElement && document.documentElement.outerHTML || '').length,
    viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio }
  };
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav) out.nav = {
      duration_ms: nav.duration,
      dom_content_loaded_ms: nav.domContentLoadedEventEnd || null,
      load_event_ms: nav.loadEventEnd || null,
      transfer_bytes: nav.transferSize || 0
    };
    out.resource_timing_count = performance.getEntriesByType('resource').length;
  } catch (e) { out.perf_error = String(e); }
  return out;
})())
"""


def png_bytes(w, h, bgra):
    stride = w * 4
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        raw.extend(bgra[y * stride:(y + 1) * stride])

    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 6)) + chunk(b"IEND", b"")


def image_stats(w, h, bgra):
    total = w * h
    step = max(1, total // 20000)
    sr = sg = sb = s = s2 = 0
    colors = set()
    n = 0
    for p in range(0, total, step):
        i = p * 4
        b, g, r = bgra[i], bgra[i + 1], bgra[i + 2]
        sr += r; sg += g; sb += b
        lum = (r * 299 + g * 587 + b * 114) / 1000
        s += lum; s2 += lum * lum
        colors.add((r >> 3, g >> 3, b >> 3))
        n += 1
    mean = s / n
    std = (max(0.0, s2 / n - mean * mean)) ** 0.5
    bits = ""
    for yy in range(8):
        for xx in range(8):
            x0 = int(xx * w / 9); x1 = int((xx + 1) * w / 9); x2 = int((xx + 2) * w / 9)
            y = min(h - 1, int((yy + 0.5) * h / 8))
            a = sum(bgra[(y * w + x) * 4 + 1] for x in range(x0, max(x0 + 1, x1)))
            b = sum(bgra[(y * w + x) * 4 + 1] for x in range(max(x0 + 1, x1), max(x0 + 2, x2)))
            bits += "1" if a >= b else "0"
    dh = "".join(format(int(bits[i:i + 4], 2), "x") for i in range(0, 64, 4))
    return {
        "screenshot_width": w, "screenshot_height": h,
        "screenshot_mean_rgb": [round(sr / n), round(sg / n), round(sb / n)],
        "screenshot_luma_stddev": round(std, 2),
        "screenshot_color_buckets": len(colors),
        "screenshot_nonblank": std > 2 and len(colors) > 4,
        "screenshot_dhash": dh,
    }


def visit(d, url, shot_path, width, height, ready_check=None):
    errors = []
    timings = {}
    metrics = {}
    t = time.perf_counter()
    try:
        d.navigate(url)
        d.wait_load(timeout=30)
        load_ms = (time.perf_counter() - t) * 1000
        t = time.perf_counter()
        d.wait_ready(timeout=30)
        timings["goto_ms"] = round(load_ms + (time.perf_counter() - t) * 1000, 1)
        timings["wait_ready_ms"] = round((time.perf_counter() - t) * 1000, 1)
        if ready_check:
            started = time.perf_counter()
            metrics["ready"] = False
            while time.perf_counter() - started < 10:
                try:
                    value = d.eval_js(ready_check)
                    if value is True or value == "true":
                        metrics["ready"] = True
                        break
                except (EvalError, TimeoutError, EngineDeadError):
                    break
                time.sleep(0.2)
            timings["readiness_ms"] = round((time.perf_counter() - started) * 1000, 1)
        time.sleep(0.2)

        t = time.perf_counter()
        try:
            raw = d.eval_js(PAGE_EXPR)
            page = json.loads(raw) if isinstance(raw, str) else raw
        except (EvalError, TimeoutError, EngineDeadError) as e:
            page = None
            errors.append(f"page eval: {e}")
        timings["eval_ms"] = round((time.perf_counter() - t) * 1000, 1)

        t = time.perf_counter()
        try:
            w, h, bgra = d.screenshot(timeout=20)
            data = png_bytes(w, h, bgra)
            if shot_path:
                with open(shot_path, "wb") as f:
                    f.write(data)
            shot = {
                "screenshot_ms": round((time.perf_counter() - t) * 1000, 1),
                "screenshot_bytes": len(data),
                "screenshot_sha256": hashlib.sha256(data).hexdigest()[:16],
            }
            shot.update(image_stats(w, h, bgra))
            metrics["screenshot"] = shot
            timings["screenshot_ms"] = shot["screenshot_ms"]
        except Exception as e:
            errors.append(f"screenshot: {e}")
            metrics["screenshot"] = {"screenshot_error": str(e)}

        try:
            net = d.net_evidence(limit=200)
        except Exception as e:
            net = None
            errors.append(f"net_evidence: {e}")
        try:
            status = d.document_status(timeout=5)
        except Exception as e:
            status = None
            errors.append(f"document_status: {e}")
        try:
            console = d.console() or []
        except Exception:
            console = []

        requests = [{
            "url": e.get("url"), "method": e.get("method"), "status": e.get("status"),
            "kind": e.get("kind"), "duration_ms": e.get("duration_ms") or e.get("ms"),
        } for e in (net or []) if isinstance(e, dict)]
        metrics["page"] = page
        metrics["network"] = {
            "request_count": len(requests) if net is not None else None,
            "supported": net is not None,
            "scope": "fetch/XHR only (engine ring buffer)",
            "requests": requests,
            "document_probe_status": status[0] if status else None,
            "document_probe_type": status[1] if status else None,
        }
        metrics["console_errors"] = [str(x)[:300] for x in console if "error" in str(x).lower()][:20]
    except Exception as e:
        errors.append(f"{type(e).__name__}: {e}")
    metrics["errors"] = errors
    metrics["timings"] = timings
    return metrics


def make_driver(args):
    return Driver(engine_path=args.engine, ephemeral=True, width=args.width, height=args.height, port=args.port)


def one_shot(args):
    t0 = time.perf_counter()
    d = None
    try:
        d = make_driver(args)
        startup_ms = round((time.perf_counter() - t0) * 1000, 1)
        m = visit(d, args.url, args.shot, args.width, args.height)
    finally:
        if d is not None:
            try: d.close(timeout=1)
            except Exception: pass
    print(json.dumps({"startup_ms": startup_ms, **m}))


def daemon(args):
    start = time.perf_counter()
    d = make_driver(args)
    print(json.dumps({"ready": True, "startup_ms": round((time.perf_counter() - start) * 1000, 1)}), flush=True)
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = json.loads(line)
        if req.get("cmd") == "exit":
            break
        m = visit(d, req["url"], req.get("shot", ""), args.width, args.height, req.get("ready_check"))
        print(json.dumps(m), flush=True)
    try: d.close(timeout=2)
    except Exception: pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="about:blank")
    ap.add_argument("--engine", required=True)
    ap.add_argument("--shot", default="")
    ap.add_argument("--width", type=int, default=1280)
    ap.add_argument("--height", type=int, default=800)
    ap.add_argument("--port", type=int, default=7411)
    ap.add_argument("--daemon", action="store_true")
    args = ap.parse_args()
    if args.daemon: daemon(args)
    else: one_shot(args)


if __name__ == "__main__":
    main()
