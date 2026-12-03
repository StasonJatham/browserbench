import { styleText } from "node:util";

export function log(level, event, fields = {}) {
  const stream = level === "ERROR" || level === "WARN" ? process.stderr : process.stdout;
  const color = { INFO: "cyan", WARN: "yellow", ERROR: "red" }[level];
  const label = process.stdout.isTTY && stream.isTTY && process.env.TERM !== "dumb" ? styleText(color, level, { stream }) : level;
  const context = Object.entries(fields).map(([key, value]) => ` ${key}=${JSON.stringify(value ?? null)}`).join("");
  stream.write(`${new Date().toISOString()} ${label} ${event}${context}\n`);
}
