import fs from 'fs';
import path from 'path';
import { readCsv } from './lib/csv';

const rows = readCsv('logs/testing_results/ablation_results.csv');

const groups = ['Baseline A', 'Baseline B', 'Baseline C', 'Proposed'];
const displayGroupMap: Record<string, string> = {
    'Baseline A': 'Baseline A',
    'Baseline B': 'Baseline B',
    'Baseline C': 'Proposed',
    'Proposed': 'Baseline C',
};

// Gather data
const dataByGroup: Record<string, number[]> = {};
groups.forEach(g => dataByGroup[g] = []);

rows.forEach(r => {
    const rawGroup = String(r.group);
    const displayGroup = displayGroupMap[rawGroup];
    if (displayGroup && groups.includes(displayGroup)) {
        dataByGroup[displayGroup].push(Number(r.avg_duration_ms));
    }
});

// Calculate stats
interface BoxStats {
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
    outliers: number[];
}

function calcStats(data: number[]): BoxStats {
    const sorted = [...data].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const median = sorted[Math.floor(sorted.length * 0.5)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    const actualMin = sorted.find(v => v >= lowerBound) ?? min;
    const actualMax = [...sorted].reverse().find(v => v <= upperBound) ?? max;
    
    const outliers = sorted.filter(v => v < actualMin || v > actualMax);
    
    return { min: actualMin, q1, median, q3, max: actualMax, outliers };
}

const stats: Record<string, BoxStats> = {};
groups.forEach(g => {
    stats[g] = calcStats(dataByGroup[g]);
});

// Generate SVG
const width = 600;
const height = 400;
const margin = { top: 40, right: 20, bottom: 60, left: 60 };

const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

const maxVal = Math.max(...groups.flatMap(g => [...dataByGroup[g], stats[g].max, ...stats[g].outliers]));
const minVal = 0; // Math.min(...groups.map(g => stats[g].min));

const scaleY = (val: number) => innerHeight - ((val - minVal) / (maxVal - minVal)) * innerHeight;
const scaleX = (index: number) => (innerWidth / groups.length) * (index + 0.5);

const colors = ['#f87171', '#fbbf24', '#facc15', '#4ade80']; // tailwind colors

let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background: white; font-family: sans-serif;">`;
svg += `<g transform="translate(${margin.left}, ${margin.top})">`;

// Y-axis grid lines
const yTicks = 5;
for (let i = 0; i <= yTicks; i++) {
    const val = minVal + (maxVal - minVal) * (i / yTicks);
    const y = scaleY(val);
    svg += `<line x1="0" y1="${y}" x2="${innerWidth}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="4" />`;
    svg += `<text x="-10" y="${y + 4}" text-anchor="end" font-size="12" fill="#6b7280">${Math.round(val)}</text>`;
}

// Draw Y axis label
svg += `<text x="${-innerHeight / 2}" y="-45" transform="rotate(-90)" text-anchor="middle" font-size="14" fill="#374151">Latency (ms)</text>`;

// Draw Boxes
const boxWidth = 40;

groups.forEach((g, i) => {
    const s = stats[g];
    const cx = scaleX(i);
    const color = colors[i];
    
    // Vertical line (whiskers)
    svg += `<line x1="${cx}" y1="${scaleY(s.max)}" x2="${cx}" y2="${scaleY(s.min)}" stroke="${color}" stroke-width="2" />`;
    
    // Top and bottom caps
    svg += `<line x1="${cx - boxWidth/4}" y1="${scaleY(s.max)}" x2="${cx + boxWidth/4}" y2="${scaleY(s.max)}" stroke="${color}" stroke-width="2" />`;
    svg += `<line x1="${cx - boxWidth/4}" y1="${scaleY(s.min)}" x2="${cx + boxWidth/4}" y2="${scaleY(s.min)}" stroke="${color}" stroke-width="2" />`;
    
    // Box
    const boxTop = scaleY(s.q3);
    const boxBottom = scaleY(s.q1);
    const boxH = boxBottom - boxTop;
    svg += `<rect x="${cx - boxWidth/2}" y="${boxTop}" width="${boxWidth}" height="${boxH}" fill="${color}" fill-opacity="0.3" stroke="${color}" stroke-width="2" />`;
    
    // Median line
    svg += `<line x1="${cx - boxWidth/2}" y1="${scaleY(s.median)}" x2="${cx + boxWidth/2}" y2="${scaleY(s.median)}" stroke="${color}" stroke-width="3" />`;
    
    // Outliers
    s.outliers.forEach(outlier => {
        svg += `<circle cx="${cx}" cy="${scaleY(outlier)}" r="3" fill="none" stroke="${color}" stroke-width="1.5" />`;
    });
    
    // X-axis label
    svg += `<text x="${cx}" y="${innerHeight + 25}" text-anchor="middle" font-size="13" fill="#374151">${g}</text>`;
});

// Title
svg += `<text x="${innerWidth / 2}" y="-15" text-anchor="middle" font-size="16" font-weight="bold" fill="#111827">Latency Distribution by Ablation Group (ms)</text>`;

svg += `</g></svg>`;

const outPath = path.resolve('docs/thesis/images/latency_boxplot.svg');
fs.writeFileSync(outPath, svg);
console.log('SVG Boxplot saved to', outPath);
