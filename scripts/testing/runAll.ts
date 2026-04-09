import fs from "fs";
import { runConcurrency } from "./runConcurrency";
import { runAblation } from "./runAblation";
import { runRegression } from "./runRegression";
import { initSurveyTemplate } from "./initSurveyTemplate";
import { ensureTestingResultDir, summaryNotesPath } from "./lib/paths";
import { effectSizeCohenD, iqr, mean, median, welchTTestApprox } from "./lib/stats";

function getBaseUrl() {
  return process.env.TEST_BASE_URL || "http://localhost:3000";
}

function buildSummary(
  concurrencyRows: Array<Record<string, unknown>>,
  ablationRows: Array<Record<string, unknown>>,
  regressionRows: Array<Record<string, unknown>>,
  surveyCount: number
) {
  const lines: string[] = [];
  lines.push("# Testing Summary Notes");
  lines.push("");
  lines.push("- 执行范围：P0+P1（并发1/2/4/8/16、A/B/Proposed每组30、回归8类每类10、问卷模板20份）。");
  lines.push("- 统计门槛：样本<20仅描述统计；样本>=20报告 p 值 + 95% CI；样本不平衡优先效应量与区间。");
  lines.push("");

  lines.push("## 1) Concurrency");
  for (const row of concurrencyRows) {
    lines.push(
      `- 并发 ${row.concurrency}：total=${row.total_requests}, success=${row.success_count}, fail=${row.fail_count}, throughput=${row.throughput_rps} rps, p95=${row.p95_ms}ms`
    );
  }
  lines.push("");

  lines.push("## 2) Ablation");
  const groupNames = ["Baseline A", "Baseline B", "Proposed"];
  const groupDurations: Record<string, number[]> = {};
  for (const groupName of groupNames) {
    const rows = ablationRows.filter((row) => row.group === groupName);
    const durations = rows.map((row) => Number(row.avg_duration_ms));
    const success = rows.map((row) => Number(row.success_rate));
    const drift = rows.map((row) => Number(row.drift_flag));
    groupDurations[groupName] = durations;
    lines.push(
      `- ${groupName} (n=${rows.length})：均值=${mean(durations).toFixed(2)}ms, 中位数=${median(durations).toFixed(2)}ms, IQR=${iqr(durations).toFixed(2)}, 成功率=${(mean(success) * 100).toFixed(2)}%, 漂移率=${(mean(drift) * 100).toFixed(2)}%`
    );
  }

  const pairings: Array<[string, string]> = [
    ["Proposed", "Baseline A"],
    ["Proposed", "Baseline B"],
  ];
  lines.push("");
  lines.push("### 推断统计");
  for (const [left, right] of pairings) {
    const a = groupDurations[left] || [];
    const b = groupDurations[right] || [];
    const nMin = Math.min(a.length, b.length);
    const effect = effectSizeCohenD(a, b);
    if (nMin >= 20) {
      const t = welchTTestApprox(a, b);
      lines.push(
        `- ${left} vs ${right}：p=${t.pValue === null ? "NA" : t.pValue.toFixed(4)}, 95%CI=${t.ci95 ? `[${t.ci95[0].toFixed(2)}, ${t.ci95[1].toFixed(2)}]` : "NA"}, d=${effect.toFixed(4)}`
      );
    } else {
      lines.push(`- ${left} vs ${right}：样本不足20，仅报告效应量 d=${effect.toFixed(4)}。`);
    }
  }
  lines.push("");

  lines.push("## 3) Regression");
  const issues = Array.from(new Set(regressionRows.map((row) => String(row.issue_id))));
  for (const issue of issues) {
    const rows = regressionRows.filter((row) => String(row.issue_id) === issue);
    const recurrence = mean(rows.map((row) => Number(row.reproduced_after_fix)));
    const recovery = mean(rows.map((row) => Number(row.recovery_success)));
    lines.push(`- ${issue}：样本=${rows.length}，复发率=${(recurrence * 100).toFixed(2)}%，恢复成功率=${(recovery * 100).toFixed(2)}%。`);
  }
  lines.push("");

  lines.push("## 4) Survey");
  lines.push(`- 已生成问卷模板行数：${surveyCount}（Likert 1-5，含 coherence/speed/immersion/rule_clarity/overall）。`);
  lines.push("- 说明：当前为模板占位，待回填真实用户评分后再执行满意度与NPS补充分析。");
  lines.push("");
  lines.push("## 5) Limitations");
  lines.push("- 若 API Key 未配置或配额不足，成功率会下降，统计结果需结合错误类型解读。");
  lines.push("- 回归触发采用接口级近似路径，覆盖稳定性优先于前端交互细节。");
  return lines.join("\n");
}

async function main() {
  ensureTestingResultDir();
  const baseUrl = getBaseUrl();
  const concurrencyRows = await runConcurrency(baseUrl);
  const ablationRows = await runAblation(baseUrl);
  const regressionRows = await runRegression(baseUrl);
  const surveyCount = initSurveyTemplate();
  const summary = buildSummary(concurrencyRows, ablationRows, regressionRows, surveyCount);
  fs.writeFileSync(summaryNotesPath, `${summary}\n`, "utf8");
  console.log("Testing collection completed.");
}

main().catch((error) => {
  console.error("Testing collection failed:", error);
  process.exit(1);
});
