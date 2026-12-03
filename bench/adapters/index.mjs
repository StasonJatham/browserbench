import { BROWSERS } from "../config.mjs";
import { PlaywrightSession } from "./playwright.mjs";
import { OxiSession } from "./oxi.mjs";
import { BrowserrSession } from "./browserr.mjs";

export function createSession(name, ctx) {
  const spec = BROWSERS[name];
  if (spec.mode === "oxi") return new OxiSession({ name, spec, ...ctx });
  if (spec.mode === "browserr") return new BrowserrSession({ name, spec, ...ctx });
  return new PlaywrightSession({ name, ...ctx });
}
