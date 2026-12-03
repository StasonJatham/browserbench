import { writeFileSync } from "node:fs";
import { summarizeImage } from "./png.mjs";

export function attachNetwork(page) {
  const requests = new Map();
  const failures = [];
  const responses = [];
  page.on("request", (r) => {
    requests.set(r, {
      url: r.url(), method: r.method(), resource_type: r.resourceType(),
      started_ms: Date.now(), status: null, size_bytes: null,
    });
  });
  page.on("response", async (res) => {
    const rec = requests.get(res.request());
    if (rec) {
      rec.status = res.status();
      const h = res.headers();
      rec.content_type = h["content-type"] || null;
      rec.content_length = h["content-length"] ? +h["content-length"] : null;
      rec.cache_control = h["cache-control"] || null;
      rec.cache_status = h["cf-cache-status"] || null;
      rec.content_encoding = h["content-encoding"] || null;
      rec.cf_ray = h["cf-ray"] || null;
      rec.server = h["server"] || null;
      rec.from_cache = res.fromServiceWorker?.() ?? null;
      rec.encoded_body_size = h["content-length"] ? +h["content-length"] : null;
    }
    responses.push(res);
  });
  page.on("requestfailed", (r) => {
    const rec = requests.get(r);
    failures.push({ url: r.url(), failure: r.failure()?.errorText || "unknown" });
    if (rec) rec.failed = true;
  });
  return {
    requests,
    failures,
    responses,
    summarize() {
      const list = [...requests.values()].map((r) => ({ ...r, started_ms: undefined }));
      const byType = {};
      const byStatus = {};
      for (const r of list) {
        byType[r.resource_type] = (byType[r.resource_type] || 0) + 1;
        const s = r.status ?? (r.failed ? "failed" : "pending");
        byStatus[s] = (byStatus[s] || 0) + 1;
      }
      const doc = list.find((r) => r.resource_type === "document" && r.status != null);
      return {
        request_count: list.length,
        response_count: list.filter((r) => r.status != null).length,
        failed_count: failures.length,
        main_status: doc?.status ?? null,
        cf_ray: doc?.cf_ray ?? null,
        server: doc?.server ?? null,
        cache_control: doc?.cache_control ?? null,
        by_type: byType,
        by_status: byStatus,
        failures,
        requests: list,
      };
    },
  };
}

export async function pageData(page) {
  return page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const paints = {};
    for (const e of performance.getEntriesByType("paint")) paints[e.name] = e.startTime;
    const resources = performance.getEntriesByType("resource").slice(0, 600).map((e) => ({
      url: e.name, type: e.initiatorType, start_ms: +e.startTime.toFixed(1),
      duration_ms: +e.duration.toFixed(1), transfer_bytes: e.transferSize || 0,
      encoded_body_bytes: e.encodedBodySize || 0, decoded_body_bytes: e.decodedBodySize || 0,
      response_status: e.responseStatus || 0, protocol: e.nextHopProtocol || null,
    }));
    let dom = {};
    try {
      dom = {
        elements: document.querySelectorAll("*").length,
        scripts: document.querySelectorAll("script").length,
        images: document.querySelectorAll("img").length,
        stylesheets: document.styleSheets.length,
        links: document.querySelectorAll("a").length,
        text_chars: (document.body?.innerText || "").length,
        html_bytes: document.documentElement?.outerHTML?.length || 0,
        viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
        screen: { w: screen.width, h: screen.height },
      };
    } catch {}
    const b = window.__bench || {};
    return {
      title: document.title,
      url: location.href,
      ready_state: document.readyState,
      ua: navigator.userAgent,
      dom,
      nav: nav ? {
        duration_ms: +nav.duration.toFixed(2),
        ttfb_ms: nav.responseStart > 0 ? +nav.responseStart.toFixed(2) : null,
        dom_interactive_ms: nav.domInteractive > 0 ? +nav.domInteractive.toFixed(2) : null,
        dom_content_loaded_ms: nav.domContentLoadedEventEnd > 0 ? +nav.domContentLoadedEventEnd.toFixed(2) : null,
        load_event_ms: nav.loadEventEnd > 0 ? +nav.loadEventEnd.toFixed(2) : null,
        transfer_bytes: nav.transferSize || 0,
        encoded_body_bytes: nav.encodedBodySize || 0,
        decoded_body_bytes: nav.decodedBodySize || 0,
        protocol: nav.nextHopProtocol || null,
        response_status: nav.responseStatus || 0,
        redirect_count: nav.redirectCount ?? null,
        dns_ms: nav.domainLookupEnd > nav.domainLookupStart ? +(nav.domainLookupEnd - nav.domainLookupStart).toFixed(2) : null,
        connect_ms: nav.connectEnd > nav.connectStart ? +(nav.connectEnd - nav.connectStart).toFixed(2) : null,
        tls_ms: nav.secureConnectionStart > 0 ? +(nav.connectEnd - nav.secureConnectionStart).toFixed(2) : null,
        request_ms: nav.responseStart > nav.requestStart ? +(nav.responseStart - nav.requestStart).toFixed(2) : null,
        download_ms: nav.responseEnd > nav.responseStart ? +(nav.responseEnd - nav.responseStart).toFixed(2) : null,
      } : null,
      paints: { fcp_ms: paints["first-paint"] ?? null, fp_ms: paints["first-contentful-paint"] ?? paints["first-paint"] ?? null, lcp_ms: b.lcp || null, lcp_element: b.lcp_element || null, cls: b.cls ?? null },
      long_tasks: b.long_tasks || [],
      resources,
      errors: b.errors || [],
    };
  });
}

export async function takeScreenshot(page, { savePath = null, collect = true } = {}) {
  const t0 = performance.now();
  const buf = await page.screenshot({ type: "png", fullPage: false, timeout: 20000 });
  const ms = performance.now() - t0;
  if (savePath) writeFileSync(savePath, buf);
  const out = { screenshot_ms: +ms.toFixed(1), screenshot_bytes: buf.length };
  if (collect) {
    try { Object.assign(out, summarizeImage(buf)); }
    catch (e) { out.screenshot_decode_error = e.message; }
  }
  return out;
}
