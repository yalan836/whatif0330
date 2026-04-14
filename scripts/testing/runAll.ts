import fs from "fs";
import { runConcurrency } from "./runConcurrency";
import { runAblation } from "./runAblation";
import { runRegression } from "./runRegression";
import { initSurveyTemplate } from "./initSurveyTemplate";
import { ensureTestingResultDir, regressionCsvPath, summaryNotesPath } from "./lib/paths";
import { getPaperDisplayLabelByRawLabel } from "./lib/groupLabels";
import { effectSizeCohenD, iqr, mean, median, welchTTestApprox } from "./lib/stats";
import { readCsv } from "./lib/csv";

function getBaseUrl() {
  return process.env.TEST_BASE_URL || "http://localhost:3000";
}

function formatPValue(pValue: number | null) {
  if (pValue === null || !Number.isFinite(pValue)) return "NA";
  if (pValue < 0.001) return "p < 0.001";
  return `p = ${pValue.toFixed(3)}`;
}

function buildSummary(
  concurrencyRows: Array<Record<string, unknown>>,
  ablationRows: Array<Record<string, unknown>>,
  regressionRows: Array<Record<string, unknown>>,
  surveyCount: number
) {
  const lines: string[] = [];
  const judgeProvider = process.env.TEST_JUDGE_PROVIDER || "qwen";
  const judgeModel = process.env.TEST_JUDGE_MODEL || "qwen-plus";
  const ablationGroupNames = Array.from(new Set(ablationRows.map((row) => String(row.group || "")).filter(Boolean)));
  lines.push("# Testing Summary Notes");
  lines.push("");
  lines.push(
    `- 执行范围：P0+P1（并发1/2/4/8/16、消融默认Baseline C且可通过环境变量扩展为多组对比、回归8类每类10、问卷模板20份）。`
  );
  lines.push("- 统计门槛：样本<20仅描述统计；样本>=20报告 Welch 独立样本 t 检验近似、p 值、95% CI 与效应量；样本不平衡优先效应量与区间。");
  lines.push(`- 独立 Judge：${judgeProvider}/${judgeModel}（DashScope OpenAI-compatible API）。`);
  lines.push("");

  lines.push("## 1) Concurrency");
  for (const row of concurrencyRows) {
    lines.push(
      `- 并发 ${row.concurrency}：total=${row.total_requests}, success=${row.success_count}, fail=${row.fail_count}, retries=${row.total_retries || 0}, rateLimited=${row.rate_limited_count || 0}, throughput=${row.throughput_rps} rps, p95=${row.p95_ms}ms`
    );
  }
  lines.push("");

  lines.push("## 2) Ablation");
  const groupDurations: Record<string, number[]> = {};
  lines.push(
    `- 实际实验组：${
      ablationGroupNames.length ? ablationGroupNames.map((groupName) => getPaperDisplayLabelByRawLabel(groupName)).join(", ") : "无"
    }`
  );
  for (const groupName of ablationGroupNames) {
    const rows = ablationRows.filter((row) => row.group === groupName);
    const durations = rows.map((row) => Number(row.avg_duration_ms));
    const success = rows.map((row) => Number(row.success_rate));
    const drift = rows.map((row) => Number(row.drift_flag));
    const judgeSuccess = rows.map((row) => Number(row.judge_success));
    const coherence = rows
      .map((row) => Number(row.coherence_score_1_5))
      .filter((value) => Number.isFinite(value) && value > 0);
    const persona = rows
      .map((row) => Number(row.persona_retention_score_1_5))
      .filter((value) => Number.isFinite(value) && value > 0);
    groupDurations[groupName] = durations;
    lines.push(
      `- ${getPaperDisplayLabelByRawLabel(groupName)} (n=${rows.length})：均值=${mean(durations).toFixed(2)}ms, 中位数=${median(durations).toFixed(
        2
      )}ms, IQR=${iqr(durations).toFixed(2)}, 成功率=${(mean(success) * 100).toFixed(2)}%, 漂移率=${(mean(drift) * 100).toFixed(
        2
      )}%, Judge成功率=${(mean(judgeSuccess) * 100).toFixed(2)}%, 连贯性=${coherence.length ? mean(coherence).toFixed(2) : "NA"}, 人设保持=${
        persona.length ? mean(persona).toFixed(2) : "NA"
      }`
    );
  }

  const pairings: Array<[string, string]> = [["Baseline C", "Baseline A"], ["Baseline C", "Baseline B"], ["Baseline C", "Proposed"]];
  const availableGroups = new Set(ablationGroupNames);
  const availablePairings = pairings.filter(([left, right]) => availableGroups.has(left) && availableGroups.has(right));
  if (availablePairings.length) {
    lines.push("");
    lines.push("### 推断统计");
    for (const [left, right] of availablePairings) {
      const a = groupDurations[left] || [];
      const b = groupDurations[right] || [];
      const nMin = Math.min(a.length, b.length);
      const effect = effectSizeCohenD(a, b);
      if (nMin >= 20) {
        const t = welchTTestApprox(a, b);
        lines.push(
          `- ${getPaperDisplayLabelByRawLabel(left)} vs ${getPaperDisplayLabelByRawLabel(right)}：Welch t(${t.df === null ? "NA" : t.df.toFixed(
            2
          )})=${t.tValue === null ? "NA" : t.tValue.toFixed(3)}, ${formatPValue(t.pValue)}, 95%CI=${
            t.ci95 ? `[${t.ci95[0].toFixed(2)}, ${t.ci95[1].toFixed(2)}]` : "NA"
          }, d=${effect.toFixed(4)}`
        );
      } else {
        lines.push(
          `- ${getPaperDisplayLabelByRawLabel(left)} vs ${getPaperDisplayLabelByRawLabel(right)}：样本不足20，仅报告效应量 d=${effect.toFixed(4)}。`
        );
      }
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
  lines.push("- 并发压测采用 Node/TypeScript worker + Promise.all 自建实现，结果反映当前 backoff 与配额约束下的工程表现。");
  lines.push(`- LLM-as-a-Judge 由独立千问模型 ${judgeModel} 执行，用于补足语义层信号，不替代人工黄金标准。`);
  lines.push("- 回归触发采用接口级近似路径，覆盖稳定性优先于前端交互细节。");
  return lines.join("\n");
}

function shouldSkipRegression() {
  return process.env.TEST_SKIP_REGRESSION === "1";
}

async function main() {
  ensureTestingResultDir();
  const baseUrl = getBaseUrl();
  const concurrencyRows = await runConcurrency(baseUrl);
  const ablationRows = await runAblation(baseUrl);
  const regressionRows = shouldSkipRegression() ? readCsv(regressionCsvPath) : await runRegression(baseUrl);
  const surveyCount = initSurveyTemplate();
  const summary = buildSummary(concurrencyRows, ablationRows, regressionRows, surveyCount);
  fs.writeFileSync(summaryNotesPath, `${summary}\n`, "utf8");
  console.log("Testing collection completed.");
}

main().catch((error) => {
  console.error("Testing collection failed:", error);
  process.exit(1);
});
