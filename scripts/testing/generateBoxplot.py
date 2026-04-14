import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os

# Set style
sns.set_theme(style="whitegrid", context="paper")
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['figure.figsize'] = (8, 5)
plt.rcParams['figure.dpi'] = 300

# Read data
df = pd.read_csv('logs/testing_results/ablation_results.csv')

# Ensure avg_duration_ms is numeric
df['avg_duration_ms'] = pd.to_numeric(df['avg_duration_ms'], errors='coerce')

# Define order and colors
order = ['Baseline A', 'Baseline B', 'Baseline C', 'Proposed']
palette = ['#f87171', '#fbbf24', '#facc15', '#4ade80']
display_group_map = {
    'Baseline A': 'Baseline A',
    'Baseline B': 'Baseline B',
    'Baseline C': 'Proposed',
    'Proposed': 'Baseline C',
}
df['group_display'] = df['group'].map(display_group_map).fillna(df['group'])

# Create plot
plt.figure()
ax = sns.boxplot(
    data=df, 
    x='group_display', 
    y='avg_duration_ms', 
    order=order,
    palette=palette,
    width=0.4,
    linewidth=1.5,
    fliersize=4
)

# Add title and labels
plt.title('Latency Distribution by Ablation Group (ms)', pad=15, fontsize=14, fontweight='bold')
plt.xlabel('')
plt.ylabel('Latency (ms)', fontsize=12)

# Adjust y-axis limits to start from 0 if appropriate
plt.ylim(0, df['avg_duration_ms'].max() * 1.05)

# Tight layout
plt.tight_layout()

# Save
out_path = 'docs/thesis/images/latency_boxplot.png'
os.makedirs(os.path.dirname(out_path), exist_ok=True)
plt.savefig(out_path, bbox_inches='tight', dpi=300)
print(f'PNG Boxplot saved to {out_path}')
