/**
 * 纯函数预算判定（R-18）。指标缺失/占位必须显式 not-run，不得默认 pass。
 * 输入 metrics：
 *   lcp: { bytes, format, candidate }
 *   firstScreenImagesBytes, ownJsBytes, asyncThirdPartyBytes, syncThirdPartyBytes,
 *   fonts: { files, bytes }, transferBytes
 */
export function evaluateBudget(metrics, budgets) {
  const checks = [];
  const add = (id, actual, limit, note = "") => {
    const status = actual === null || actual === undefined ? "not-run" : actual > limit ? "fail" : "pass";
    checks.push({ id, actual, limit, status, note });
  };

  if (metrics.lcp?.bytes == null) {
    checks.push({ id: "lcp-mobile", actual: null, limit: budgets.lcp.mobileBytes, status: "not-run", note: "no LCP candidate" });
    checks.push({ id: "lcp-desktop", actual: null, limit: budgets.lcp.desktopBytes, status: "not-run", note: "no LCP candidate" });
  } else {
    add("lcp-mobile", metrics.lcp.bytes, budgets.lcp.mobileBytes);
    add("lcp-desktop", metrics.lcp.bytes, budgets.lcp.desktopBytes);
  }

  if (metrics.lcp?.format && !budgets.lcp.rasterFormats.includes(metrics.lcp.format))
    checks.push({ id: "lcp-format", actual: metrics.lcp.format, limit: budgets.lcp.rasterFormats.join("|"), status: "not-run", note: "占位/非位图，真实摄影未交付（R-22）" });
  else if (metrics.lcp?.format) checks.push({ id: "lcp-format", actual: metrics.lcp.format, limit: budgets.lcp.rasterFormats.join("|"), status: "pass", note: "" });
  else checks.push({ id: "lcp-format", actual: null, limit: budgets.lcp.rasterFormats.join("|"), status: "not-run", note: "no LCP candidate" });

  add("first-screen-images", metrics.firstScreenImagesBytes, budgets.firstScreenImagesBytes);
  add("own-js-initial", metrics.ownJsBytes, budgets.ownJsInitialBytes);
  add("async-third-party", metrics.asyncThirdPartyBytes, budgets.asyncThirdPartyBytes);
  add("sync-third-party", metrics.syncThirdPartyBytes, budgets.syncThirdPartyBytes);
  add("fonts-files", metrics.fonts?.files, budgets.fonts.maxFiles);
  add("fonts-bytes", metrics.fonts?.bytes, budgets.fonts.totalBytes);
  add("transfer", metrics.transferBytes, budgets.transferBytes);

  const fails = checks.filter((c) => c.status === "fail");
  const notRun = checks.filter((c) => c.status === "not-run");
  return { checks, fails, notRun, status: fails.length ? "fail" : notRun.length ? "incomplete" : "pass" };
}
