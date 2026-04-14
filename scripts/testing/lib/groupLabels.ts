import { TextExperimentGroup } from "./httpClient";

const RAW_GROUP_LABELS: Record<TextExperimentGroup, string> = {
  baseline_a: "Baseline A",
  baseline_b: "Baseline B",
  baseline_c: "Baseline C",
  proposed: "Proposed",
};

const PAPER_DISPLAY_LABELS: Record<TextExperimentGroup, string> = {
  baseline_a: "Baseline A",
  baseline_b: "Baseline B",
  baseline_c: "Proposed",
  proposed: "Baseline C",
};

const RAW_TO_PAPER_DISPLAY: Record<string, string> = {
  "Baseline A": "Baseline A",
  "Baseline B": "Baseline B",
  "Baseline C": "Proposed",
  Proposed: "Baseline C",
};

export function getRawGroupLabel(key: TextExperimentGroup) {
  return RAW_GROUP_LABELS[key];
}

export function getPaperDisplayLabelByKey(key: TextExperimentGroup) {
  return PAPER_DISPLAY_LABELS[key];
}

export function getPaperDisplayLabelByRawLabel(rawLabel: string) {
  return RAW_TO_PAPER_DISPLAY[rawLabel] || rawLabel;
}

export function matchesRequestedGroup(
  group: { key: TextExperimentGroup; label: string },
  requested: Set<string>
) {
  return (
    requested.has(group.key) ||
    requested.has(group.label.toLowerCase()) ||
    requested.has(getPaperDisplayLabelByKey(group.key).toLowerCase())
  );
}
