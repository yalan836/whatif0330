import os
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns


ROOT = Path(__file__).resolve().parents[2]
ABLATION_CSV = ROOT / "logs" / "testing_results" / "ablation_results.csv"
REGRESSION_CSV = ROOT / "logs" / "testing_results" / "regression_results.csv"
ASSET_DIR = ROOT / "docs" / "ppt规划" / "assets"


def configure_matplotlib():
    sns.set_theme(style="whitegrid", context="talk")
    plt.rcParams["font.family"] = "sans-serif"
    plt.rcParams["font.sans-serif"] = [
        "Microsoft YaHei",
        "SimHei",
        "Noto Sans CJK SC",
        "Arial",
        "DejaVu Sans",
    ]
    plt.rcParams["axes.unicode_minus"] = False
    plt.rcParams["figure.dpi"] = 200
    plt.rcParams["savefig.dpi"] = 300
    plt.rcParams["svg.fonttype"] = "none"


def ensure_output_dir():
    os.makedirs(ASSET_DIR, exist_ok=True)


def parse_issue_order(issue_id: str):
    return tuple(int(part) for part in str(issue_id).split("."))


def generate_ablation_chart():
    df = pd.read_csv(ABLATION_CSV)
    df["avg_duration_ms"] = pd.to_numeric(df["avg_duration_ms"], errors="coerce")

    order = ["Baseline A", "Baseline B", "Baseline C", "Proposed"]
    palette = ["#94A3B8", "#60A5FA", "#F59E0B", "#10B981"]

    summary = (
        df.groupby("group", as_index=False)["avg_duration_ms"]
        .mean()
        .rename(columns={"avg_duration_ms": "mean_latency_ms"})
    )
    summary["group"] = pd.Categorical(summary["group"], categories=order, ordered=True)
    summary = summary.sort_values("group")

    fig, ax = plt.subplots(figsize=(12, 7))
    bars = ax.bar(
        summary["group"],
        summary["mean_latency_ms"],
        color=palette,
        width=0.62,
        edgecolor="#334155",
        linewidth=1.0,
    )

    ax.set_title("Ablation Results: Mean Latency by Group", fontsize=20, fontweight="bold", pad=16)
    ax.set_xlabel("")
    ax.set_ylabel("Mean latency (ms)", fontsize=14)
    ax.set_ylim(0, summary["mean_latency_ms"].max() * 1.18)
    ax.grid(axis="y", linestyle="--", alpha=0.35)
    ax.grid(axis="x", visible=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    for bar, value in zip(bars, summary["mean_latency_ms"]):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            value + summary["mean_latency_ms"].max() * 0.025,
            f"{value:.0f} ms",
            ha="center",
            va="bottom",
            fontsize=12,
            color="#0F172A",
            fontweight="bold",
        )

    ax.text(
        0.99,
        0.96,
        "Lower is better",
        transform=ax.transAxes,
        ha="right",
        va="top",
        fontsize=12,
        color="#475569",
    )

    fig.tight_layout()
    fig.savefig(ASSET_DIR / "sec-8-1-2-mean-latency-by-ablation-group.svg", bbox_inches="tight")
    plt.close(fig)


def generate_regression_chart():
    df = pd.read_csv(REGRESSION_CSV)
    df["reproduced_after_fix"] = pd.to_numeric(df["reproduced_after_fix"], errors="coerce")

    summary = (
        df.groupby("issue_id", as_index=False)["reproduced_after_fix"]
        .mean()
        .rename(columns={"reproduced_after_fix": "recurrence_rate"})
    )
    summary["recurrence_rate_pct"] = summary["recurrence_rate"] * 100
    summary = summary.iloc[summary["issue_id"].map(parse_issue_order).argsort()]

    colors = ["#EF4444" if v > 0 else "#10B981" for v in summary["recurrence_rate_pct"]]

    fig, ax = plt.subplots(figsize=(12, 7))
    bars = ax.bar(
        summary["issue_id"],
        summary["recurrence_rate_pct"],
        color=colors,
        width=0.62,
        edgecolor="#334155",
        linewidth=1.0,
    )

    ax.set_title("Regression Results: Recurrence Rate by Issue", fontsize=20, fontweight="bold", pad=16)
    ax.set_xlabel("Issue cluster", fontsize=14)
    ax.set_ylabel("Recurrence rate (%)", fontsize=14)
    ax.set_ylim(0, 110)
    ax.grid(axis="y", linestyle="--", alpha=0.35)
    ax.grid(axis="x", visible=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    for bar, value in zip(bars, summary["recurrence_rate_pct"]):
        label = f"{value:.0f}%"
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            value + 3,
            label,
            ha="center",
            va="bottom",
            fontsize=12,
            color="#0F172A",
            fontweight="bold",
        )

    ax.text(
        0.99,
        0.96,
        "Lower is better | Remaining high-risk clusters: 6.3.3, 6.3.7",
        transform=ax.transAxes,
        ha="right",
        va="top",
        fontsize=12,
        color="#475569",
    )

    fig.tight_layout()
    fig.savefig(ASSET_DIR / "sec-8-1-3-recurrence-rate-by-issue.svg", bbox_inches="tight")
    plt.close(fig)


def main():
    configure_matplotlib()
    ensure_output_dir()
    generate_ablation_chart()
    generate_regression_chart()
    print("Generated PPT slide 8 charts in:", ASSET_DIR)


if __name__ == "__main__":
    main()
