import { readFileSync } from "node:fs";
import { join } from "node:path";
import { imageHash, hashDistance } from "./image-hash.mjs";
import { sleep } from "./util.mjs";

const rules = {
  "karl-fail": { region: { x: 655, y: 765, width: 175, height: 35 }, wholeMax: 1.76, regionMax: 19.26 },
  "deutsche-rentenversicherung": { region: { x: 680, y: 360, width: 520, height: 280 }, wholeMax: 1.1, regionMax: 1 },
  "google-de": { region: { x: 370, y: 315, width: 540, height: 65 }, wholeMax: 4, regionMax: 8 },
  "rockstar-vi": { region: { x: 180, y: 140, width: 890, height: 480 }, wholeMax: 5, regionMax: 8 },
};

function readyPage(name) {
  const visible = (el) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight &&
      style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0;
  };
  const images = () => [...document.images].filter((img) => visible(img) && img.complete && img.naturalWidth > 0);
  switch (name) {
    case "karl-fail":
      return images().some((img) => {
        const rect = img.getBoundingClientRect();
        return rect.left < 820 && rect.right > 655 && rect.top < 800 && rect.bottom > 765;
      });
    case "deutsche-rentenversicherung":
      return images().some((img) => /Portrait_Mutter_Vater_Tochter/.test(img.currentSrc || img.src));
    case "google-de": {
      const reject = [...document.querySelectorAll("button")].find((button) => /^(alle ablehnen|reject all)$/i.test(button.textContent.trim()) && visible(button));
      if (reject) {
        if (!reject.dataset.renderbenchClicked) {
          reject.dataset.renderbenchClicked = "true";
          reject.click();
        }
        return false;
      }
      return visible(document.querySelector('textarea[name="q"],input[name="q"]')) &&
        !/Bevor Sie zu Google|Before you continue to Google/i.test(document.body.innerText);
    }
    case "rockstar-vi": {
      const link = [...document.querySelectorAll("a,button")].find((el) => /^(Jetzt kaufen|Buy now)$/i.test(el.innerText?.trim()) && visible(el));
      if (!link) return false;
      const rect = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    }
    default:
      return false;
  }
}

export function readyExpression(run) {
  if (!rules[run]) throw new Error(`No verified readiness rule for ${run}`);
  return `(${readyPage.toString()})(${JSON.stringify(run)})`;
}

export async function awaitLiveReady(probe, timeoutMs) {
  const deadline = performance.now() + timeoutMs;
  do {
    try { if (await probe() === true) return true; } catch { /* a navigation can replace the execution context */ }
    if (performance.now() >= deadline) break;
    await sleep(200);
  } while (true);
  return false;
}

export function loadReferences(dir, runs) {
  return Object.fromEntries(runs.map(({ name }) => {
    const rule = rules[name];
    if (!rule) throw new Error(`No verified screenshot rule for ${name}`);
    const reference = imageHash(readFileSync(join(dir, `${name}.png`)), rule.region);
    if (!reference) throw new Error(`Expected a 1280x800 reference for ${name}`);
    return [name, { rule, reference }];
  }));
}

export function verifyCapture(buffer, { rule, reference }) {
  const hash = imageHash(buffer, rule.region);
  if (!hash) return { ok: false, reason: "capture is missing or not 1280x800" };
  const whole = hashDistance(hash.whole, reference.whole);
  const region = hashDistance(hash.region, reference.region);
  return { ok: whole <= rule.wholeMax && region <= rule.regionMax, whole, region };
}
