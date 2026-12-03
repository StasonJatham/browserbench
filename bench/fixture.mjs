import http from "node:http";
import zlib from "node:zlib";

function pixelPng(r, g, b) {
  const w = 8, h = 8;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const HTML = `<!doctype html><html><head><meta charset="utf-8"><title>renderbench fixture</title>
<style>body{margin:0;font:16px system-ui;background:#f4f4f4;color:#111}
header{background:#123;color:#fff;padding:24px}main{max-width:900px;margin:0 auto;padding:24px}
.card{background:#fff;border:1px solid #ccc;border-radius:8px;padding:16px;margin:16px 0}
img{width:120px;height:120px;image-rendering:pixelated;display:inline-block}
#out{font-weight:bold}</style></head>
<body><header><h1>Deterministic render fixture</h1></header><main>
<div class="card"><img src="/red.png" alt="red"><img src="/blue.png" alt="blue">
<p>Rendered paragraphs, layout, images, CSS and JavaScript.</p></div>
<div class="card"><p id="out">waiting</p></div>
<p>${"lorem ipsum ".repeat(120)}</p>
<script>
document.getElementById("out").textContent = "js-ok";
for (let i=0;i<50;i++){const d=document.createElement("div");d.className="card";d.textContent="row "+i;document.querySelector("main").appendChild(d);}
fetch("/api.json").then(r=>r.json()).then(j=>{document.getElementById("out").textContent="fetch-ok-"+j.ok;});
const x=new XMLHttpRequest();x.open("GET","/xhr.json");x.send();
</script></main></body></html>`;

export async function startFixture() {
  const server = http.createServer((req, res) => {
    if (req.url === "/red.png") return send(res, "image/png", pixelPng(220, 30, 30));
    if (req.url === "/blue.png") return send(res, "image/png", pixelPng(30, 60, 220));
    if (req.url.startsWith("/api.json")) return send(res, "application/json", Buffer.from('{"ok":true}'));
    if (req.url.startsWith("/xhr.json")) return send(res, "application/json", Buffer.from('{"xhr":true}'));
    send(res, "text/html; charset=utf-8", Buffer.from(HTML));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((r) => server.close(r)) };
}

function send(res, type, body) {
  res.writeHead(200, { "content-type": type, "content-length": body.length, "cache-control": "no-store" });
  res.end(body);
}
