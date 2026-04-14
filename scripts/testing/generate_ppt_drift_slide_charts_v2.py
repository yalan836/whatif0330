from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns


ROOT = Path(__file__).resolve().parents[2]
ASSET_DIR = ROOT / "docs" / "ppt规划" / "assets"


OVERALL_ROWS = [
    {"group": "Baseline A", "accuracy": 27.08, "non_contradiction": 32.29},
    {"group": "Baseline B", "accuracy": 32.29, "non_contradiction": 36.46},
    {"group": "Baseline C", "accuracy": 40.63, "non_contradiction": 46.88},
    {"group": "Proposed", "accuracy": 90.63, "non_contradiction": 92.71},
]

BY_TYPE_ROWS = [
    {"group": "Baseline A", "type": "Fact", "accuracy": 12.50},
    {"group": "Baseline A", "type": "Rule", "accuracy": 75.00},
    {"group": "Baseline A", "type": "State", "accuracy": 16.67},
    {"group": "Baseline A", "type": "Causal", "accuracy": 4.17},
    {"group": "Baseline B", "type": "Fact", "accuracy": 20.83},
    {"group": "Baseline B", "type": "Rule", "accuracy": 87.50},
    {"group": "Baseline B", "type": "State", "accuracy": 16.67},
    {"group": "Baseline B", "type": "Causal", "accuracy": 4.17},
    {"group": "Baseline C", "type": "Fact", "accuracy": 41.67},
    {"group": "Baseline C", "type": "Rule", "accuracy": 58.33},
    {"group": "Baseline C", "type": "State", "accuracy": 41.67},
    {"group": "Baseline C", "type": "Causal", "accuracy": 20.83},
    {"group": "Proposed", "type": "Fact", "accuracy": 95.83},
    {"group": "Proposed", "type": "Rule", "accuracy": 100.00},
    {"group": "Proposed", "type": "State", "accuracy": 79.17},
    {"group": "Proposed", "type": "Causal", "accuracy": 87.50},
]


def configure_style():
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


def generate_overall_chart():
    df = pd.DataFrame(OVERALL_ROWS)
    order = ["Baseline A", "Baseline B", "Baseline C", "Proposed"]
    metric_colors = {
        "Accuracy": "#60A5FA",
        "Non-Contradiction": "#10B981",
    }

    x = np.arange(len(order))
    width = 0.34

    accuracy = df.set_index("group").loc[order, "accuracy"].values
    non_contradiction = df.set_index("group").loc[order, "non_contradiction"].values

    fig, ax = plt.subplots(figsize=(12, 7))
    bars1 = ax.bar(
        x - width / 2,
        accuracy,
        width,
        label="Accuracy",
        color=metric_colors["Accuracy"],
        edgecolor="#1E293B",
        linewidth=1.0,
    )
    bars2 = ax.bar(
        x + width / 2,
        non_contradiction,
        width,
        label="Non-Contradiction",
        color=metric_colors["Non-Contradiction"],
        edgecolor="#1E293B",
        linewidth=1.0,
    )

    ax.set_title("Four-Group Drift Benchmark: Overall Results", fontsize=20, fontweight="bold", pad=16)
    ax.set_ylabel("Percentage (%)", fontsize=14)
    ax.set_xlabel("")
    ax.set_xticks(x)
    ax.set_xticklabels(order, fontsize=13)
    ax.set_ylim(0, 105)
    ax.grid(axis="y", linestyle="--", alpha=0.35)
    ax.grid(axis="x", visible=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.legend(frameon=False, loc="upper left")

    for bars in (bars1, bars2):
        for bar in bars:
            value = bar.get_height()
            ax.text(
                bar.get_x() + bar.get_width() / 2,
                value + 2.2,
                f"{value:.2f}%",
                ha="center",
                va="bottom",
                fontsize=11,
                color="#0F172A",
                fontweight="bold",
            )

    ax.text(
        0.99,
        0.96,
        "Proposed ranks highest under the unified protocol",
        transform=ax.transAxes,
        ha="right",
        va="top",
        fontsize=12,
        color="#475569",
    )

    fig.tight_layout()
    fig.savefig(ASSET_DIR / "sec-7-1-2-four-group-drift-overall.svg", bbox_inches="tight")
    plt.close(fig)


def generate_by_type_heatmap():
    df = pd.DataFrame(BY_TYPE_ROWS)
    type_order = ["Fact", "Rule", "State", "Causal"]
    group_order = ["Baseline A", "Baseline B", "Baseline C", "Proposed"]
    matrix = (
        df.pivot(index="type", columns="group", values="accuracy")
        .reindex(index=type_order, columns=group_order)
    )

    fig, ax = plt.subplots(figsize=(10, 6.8))
    cmap = sns.color_palette("YlGnBu", as_cmap=True)
    sns.heatmap(
        matrix,
        annot=matrix.applymap(lambda v: f"{v:.2f}%"),
        fmt="",
        cmap=cmap,
        vmin=0,
        vmax=100,
        linewidths=1.5,
        linecolor="#FFFFFF",
        cbar_kws={"label": "Accuracy (%)"},
        annot_kws={"fontsize": 12, "fontweight": "bold"},
        ax=ax,
    )

    ax.set_title("Four-Group Drift Benchmark: Accuracy by Constraint Type", fontsize=19, fontweight="bold", pad=16)
    ax.set_xlabel("")
    ax.set_ylabel("")
    ax.tick_params(axis="x", rotation=0, labelsize=13)
    ax.tick_params(axis="y", rotation=0, labelsize=13)

    ax.text(
        0.99,
        -0.14,
        "Largest gaps appear in State and Causal retention",
        transform=ax.transAxes,
        ha="right",
        va="top",
        fontsize=12,
        color="#475569",
    )

    fig.tight_layout()
    fig.savefig(ASSET_DIR / "sec-7-1-2-four-group-drift-by-type.svg", bbox_inches="tight")
    plt.close(fig)


def main():
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    configure_style()
    generate_overall_chart()
    generate_by_type_heatmap()
    print("Generated four-group drift charts in:", ASSET_DIR)


if __name__ == "__main__":
    main()
