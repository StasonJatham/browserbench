#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { imageHash, hashDistance } from "./lib/image-hash.mjs";

const { values } = parseArgs({ options: {
  out: { type: "string" }, review: { type: "string" }, report: { type: "string" },
} });
if (!values.out || !values.review || !values.report) {
  throw new Error("Usage: node bench/check-images.mjs --out RUN_DIR --review visual-review.json --report OUTPUT.md");
}
const out = resolve(values.out);
const review = JSON.parse(readFileSync(values.review, "utf8"));
const referenceDir = join(out, "diagnostics", "references");
const references = JSON.parse(readFileSync(join(referenceDir, "metadata.json"), "utf8"));
const screenshots = readdirSync(join(out, "screenshots")).filter((name) => name.endsWith(".png"));
const regions = {
  "karl-fail": { x: 655, y: 765, width: 175, height: 35 },
  "deutsche-rentenversicherung": { x: 680, y: 360, width: 520, height: 280 },
};
const fmt = (n) => n.toFixed(2);
let md = `# Reference screenshot hash check

One fresh Chrome viewport capture per workload. The check compares the stored PNGs with those references. It makes no browser launches or network requests.

SHA-256 identifies byte-identical PNGs. The perceptual color hash compares block-averaged RGB on a 0–100 distance scale. For the two reviewed content pages, a second hash covers the story thumbnail or carousel photo. Only 1280×800 images are compared.

`;

for (const { name, status } of references) {
  const reference = imageHash(readFileSync(join(referenceDir, `${name}.png`)), regions[name]);
  const finding = review.references?.[name];
  const readyPath = join(out, "diagnostics", "references-ready", `${name}.png`);
  const ready = existsSync(readyPath) ? imageHash(readFileSync(readyPath), null) : null;
  const scored = [];
  let differentSize = 0;
  for (const file of screenshots.filter((file) => file.startsWith(`${name}-`))) {
    const match = file.slice(name.length + 1).match(/^(.+)-(cold|warm)-(\d+)\.png$/);
    if (!match) continue;
    const [, browser, scenario, iteration] = match;
    const hash = imageHash(readFileSync(join(out, "screenshots", file)), regions[name]);
    if (!hash) { differentSize++; continue; }
    const label = review.groups[`${name}__${browser}__${scenario}`];
    scored.push({
      browser, scenario, iteration: Number(iteration), label,
      exact: hash.sha256 === reference.sha256,
      whole: hashDistance(hash.whole, reference.whole),
      region: hash.region ? hashDistance(hash.region, reference.region) : null,
      readyDistance: ready ? hashDistance(hash.whole, ready.whole) : null,
    });
  }
  md += `## ${name}

Reference HTTP **${status}**. SHA-256 \`${reference.sha256}\`. ${scored.length} saved captures share its dimensions; ${differentSize} have a different size. ${scored.filter(({ exact }) => exact).length} are byte-identical.

`;
  if (finding?.status !== "passed" || !regions[name]) {
    md += `**Unqualified reference.** ${finding?.detail ?? "No reviewed content regions were established."}

`;
    if (ready) {
      const distance = hashDistance(reference.whole, ready.whole);
      const controls = scored.filter((sample) => sample.browser === "chrome").map((sample) => sample.readyDistance);
      const archived = controls.length ? ` The ${controls.length} saved Chrome captures were ${fmt(Math.min(...controls))}–${fmt(Math.max(...controls))} points away.` : "";
      md += `The separate ready-state Chrome capture was ${fmt(distance)} points away from the original capture on the whole-image color hash.${archived}

`;
    }
    continue;
  }

  const controls = scored.filter((r) => r.label?.status === "passed" && r.label.samples.slice(0, -1).includes(r.iteration));
  const heldOut = scored.filter((r) => r.label?.status === "passed" && r.label.samples.at(-1) === r.iteration);
  const knownBad = scored.filter((r) => r.label?.status === "failed" && r.label.samples.includes(r.iteration));
  const wholeMax = Math.max(...controls.map(({ whole }) => whole)) + 1;
  const regionMax = Math.max(...controls.map(({ region }) => region)) + 1;
  const pass = ({ whole, region }) => whole <= wholeMax && region <= regionMax;
  const heldPassed = heldOut.filter(pass).length;
  const badRejected = knownBad.filter((r) => !pass(r)).length;
  const calibrated = controls.length && heldOut.length && knownBad.length && heldPassed === heldOut.length && badRejected === knownBad.length;
  md += `**Sanity check: ${calibrated ? "passed" : "inconclusive"}.** The thresholds were set from ${controls.length} reviewed controls with a one-point margin. ${heldPassed}/${heldOut.length} held-out good captures matched and ${badRejected}/${knownBad.length} known defective captures were rejected. Whole-image limit ${fmt(wholeMax)}, critical-region limit ${fmt(regionMax)}.

| Browser | Mode | Saved frames | Hash matches | Worst whole distance | Worst region distance |
| --- | --- | ---: | ---: | ---: | ---: |
`;
  const cohorts = Map.groupBy(scored, ({ browser, scenario }) => `${browser} ${scenario}`);
  for (const frames of cohorts.values()) {
    const { browser, scenario } = frames[0];
    md += `| ${browser} | ${scenario} | ${frames.length} | ${calibrated ? frames.filter(pass).length : "—"} | ${fmt(Math.max(...frames.map(({ whole }) => whole)))} | ${fmt(Math.max(...frames.map(({ region }) => region)))} |\n`;
  }
  md += "\n";
}

md += "This check covers saved samples only. Held-out captures are separate saved iterations, and some may have identical pixels to calibration samples. It cannot retroactively validate uncaptured visits or turn a loading screen, consent dialog, or challenge page into a usable performance result.\n";
writeFileSync(values.report, md);
console.log(`Wrote ${values.report}`);
