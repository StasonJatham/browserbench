import { performance } from "node:perf_hooks";
import { log } from "./log.mjs";
import { createLogUpdate } from "log-update";

function duration(milliseconds) {
  const seconds = Math.max(0, Math.round(milliseconds / 1_000));
  const hours = Math.floor(seconds / 3_600);
  const minutes = Math.floor(seconds % 3_600 / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  return hours ? `${hours}h ${minutes}m ${remainder}s` : `${minutes}m ${remainder}s`;
}

export class Progress {
  constructor(total) {
    this.total = total;
    this.attempted = 0;
    this.failed = 0;
    this.skipped = 0;
    this.started = performance.now();
    this.label = "Preparing run";
    this.terminal = process.stdout.isTTY && process.env.TERM !== "dumb";
    this.live = this.terminal ? createLogUpdate(process.stdout, { showCursor: true }) : null;
    this.timer = setInterval(() => this.draw(), this.terminal ? 1_000 : 15_000);
    this.timer.unref();
  }

  snapshot() {
    const elapsed = performance.now() - this.started;
    const accounted = this.attempted + this.skipped;
    return {
      attempted: this.attempted, failed: this.failed, skipped: this.skipped, planned: this.total,
      elapsed_ms: Math.round(elapsed),
      eta_ms: this.attempted ? Math.round(elapsed / accounted * (this.total - accounted)) : null,
    };
  }

  formatStatus() {
    const { attempted, failed, skipped, planned, elapsed_ms, eta_ms } = this.snapshot();
    const accounted = attempted + skipped;
    const width = 16;
    const filled = Math.floor(width * accounted / planned);
    const bar = `[${"#".repeat(filled)}${".".repeat(width - filled)}]`;
    const eta = eta_ms == null ? "—" : duration(eta_ms);
    return `${bar} ${accounted}/${planned} · ${failed} failed · ${skipped} skipped · ${duration(elapsed_ms)} elapsed · ETA ${eta}`;
  }

  clear() {
    this.live?.clear();
  }

  draw() {
    if (this.live) this.live(`${this.formatStatus()} · ${this.label}`);
    else log("INFO", "progress", this.snapshot());
  }

  phase(event, label, fields) {
    this.clear();
    this.label = label;
    log("INFO", event, fields);
  }

  group({ run, browser, scenario, count: visits, round }, index, count) {
    this.phase("block_started", `Round ${round} · ${run.name} / ${browser} / ${scenario}`, {
      run: run.name, browser, scenario, round, block: index + 1, blocks: count, visits,
    });
  }

  visit(record) {
    this.clear();
    this.attempted++;
    const failedChecks = Object.entries(record.validation?.checks ?? {})
      .filter(([, passed]) => !passed)
      .map(([name]) => name);
    const status = !record.ok ? "failed" : record.validation?.ok === false ? "invalid" : "ok";
    if (status !== "ok") this.failed++;
    const error = record.error || record.goto_error || record.screenshot?.screenshot_error;
    log(status === "ok" ? "INFO" : "WARN", "visit_finished", {
      run: record.run, browser: record.browser, scenario: record.scenario, round: record.round,
      iteration: record.iteration, status, nav_ms: record.events?.goto_ms, total_ms: record.total_ms,
      cpu_ms: record.cpu?.cpu_total_ms, rss_mib: record.mem_peak_mb,
      ...(error ? { error: String(error).slice(0, 300) } : {}),
      ...(failedChecks.length ? { failed_checks: failedChecks } : {}),
    });
    if (this.terminal || this.attempted % 10 === 0) this.draw();
  }

  skip(count, context, reason) {
    this.clear();
    this.skipped += count;
    log("WARN", "block_incomplete", { ...context, skipped: count, reason });
  }

  close(status) {
    clearInterval(this.timer);
    this.clear();
    log(status === "complete" && !this.failed ? "INFO" : "WARN", "run_finished", { status, ...this.snapshot() });
  }
}
