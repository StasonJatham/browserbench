import http from "node:http";
import { PNG } from "pngjs";

export const FIXTURE_VERSION = "fixture-v1";
export const FIXTURE_READY = "Renderbench fixture v1 ready";

function pixelPng(r, g, b) {
  const width = 8, height = 8;
  const data = Buffer.alloc(width * height * 4).fill(Buffer.from([r, g, b, 255]));
  return PNG.sync.write({ width, height, data }, { colorType: 2 });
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
const xhr = new Promise((resolve, reject) => {
  const x = new XMLHttpRequest();
  x.open("GET", "/xhr.json");
  x.onload = () => resolve(x.status === 200 && JSON.parse(x.responseText).xhr === true);
  x.onerror = reject;
  x.send();
});
const images = [...document.images].map(img => new Promise(resolve => {
  if (img.complete) resolve(img.naturalWidth === 8);
  else {
    img.onload = () => resolve(img.naturalWidth === 8);
    img.onerror = () => resolve(false);
  }
}));
Promise.all([fetch("/api.json").then(r => r.json()).then(j => j.ok === true), xhr, ...images])
  .then(results => {
    const rows = document.querySelectorAll("main > .card").length === 52;
    const css = getComputedStyle(document.querySelector("header")).backgroundColor === "rgb(17, 34, 51)";
    if (rows && css && results.every(Boolean)) {
      document.getElementById("out").textContent = "fixture checks passed";
      document.title = ${JSON.stringify(FIXTURE_READY)};
    }
  });
</script></main></body></html>`;

export async function startFixture() {
  const files = new Map([
    ["/", ["text/html; charset=utf-8", Buffer.from(HTML)]],
    ["/red.png", ["image/png", pixelPng(220, 30, 30)]],
    ["/blue.png", ["image/png", pixelPng(30, 60, 220)]],
    ["/api.json", ["application/json", Buffer.from('{"ok":true}')]],
    ["/xhr.json", ["application/json", Buffer.from('{"xhr":true}')]],
  ]);
  const server = http.createServer((req, res) => {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    const file = files.get(path);
    if (!file) { res.writeHead(404).end(); return; }
    send(res, ...file, req.method === "HEAD");
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((r) => server.close(r)) };
}

function send(res, type, body, head) {
  res.writeHead(200, { "content-type": type, "content-length": body.length, "cache-control": "no-store" });
  res.end(head ? undefined : body);
}
