# Weight Sensitivity Summary

- Base URL: http://127.0.0.1:3000
- Samples per setting: 10
- Long-round protocol: 40 turns

## Descriptive Statistics
- Current (0.60/0.25/0.15): coherence=4.70, persona=5.00, latency=4395.17ms
- Relevance-heavy (0.80/0.10/0.10): coherence=5.00, persona=5.00, latency=4010.20ms
- Balanced (0.50/0.30/0.20): coherence=5.00, persona=4.90, latency=4828.66ms
- Role-adjusted (0.60/0.25/0.15; 0.60/0.60/0.25): coherence=4.10, persona=4.10, latency=4365.71ms

## Current vs Alternatives
- Current vs Relevance-heavy (0.80/0.10/0.10): meanDiff=-0.30, p=0.050, 95%CI=[-0.60, -0.00], d=-0.8783
- Current vs Balanced (0.50/0.30/0.20): meanDiff=-0.30, p=0.050, 95%CI=[-0.60, -0.00], d=-0.8783
- Current vs Role-adjusted (0.60/0.25/0.15; 0.60/0.60/0.25): meanDiff=0.60, p=0.214, 95%CI=[-0.35, 1.55], d=0.5555
