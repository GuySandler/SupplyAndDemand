import {
  Chart,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import type { ChartConfiguration, Plugin, ScriptableContext, TooltipItem } from 'chart.js';
import { sandboxEquilibrium } from './sandbox';
import type { Equilibrium } from './sandbox';

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Filler, Legend);

const ink = '#1F1976';
const softInk = '#4a5a72';
const background = '#EAF7FF';
const demand = '#2b68c9';
const supply = '#c5472b';
const accent2 = '#8FC55C';
const fonts = '"Tilt Warp", system-ui, sans-serif';

function alpha(hex: string, a: number): string {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

type Point = { x: number; y: number };

function edgeRadius(radius: number) {
    return (ctx: ScriptableContext<'line'>) => {
        const raw = ctx.raw as Point | undefined;
        if (!raw) return radius;
        const onEdge = raw.x <= 0 || raw.x >= 100 || raw.y <= 0 || raw.y >= 100;
        return onEdge ? 0 : radius;
    };
}

export interface ChartHandle {
    destroy: () => void;
    setValue?: (value: number) => void;
    setState?: (state: SandboxChartState) => void;
}

const demandPoints: Point[] = [
    { x: 0, y: 100 },
    { x: 20, y: 80 },
    { x: 40, y: 60 },
    { x: 60, y: 40 },
    { x: 80, y: 20 },
    { x: 100, y: 0 },
];

const supplyPoints: Point[] = [
    { x: 0, y: 0 },
    { x: 20, y: 20 },
    { x: 40, y: 40 },
    { x: 60, y: 60 },
    { x: 80, y: 80 },
    { x: 100, y: 100 },
];

function makeScales(xTitle = 'Quantity Demand(units)') {
    return {
        x: {
            type: 'linear' as const,
            min: 0,
            max: 100,
            title: {
                display: true,
                text: xTitle,
                color: ink,
                font: { family: fonts, size: 12 },
            },
            ticks: {
                color: softInk,
                font: { family: fonts, size: 11 },
                stepSize: 20,
            },
            grid: { color: alpha(ink, 0.08) },
            border: { color: alpha(ink, 0.35) },
        },
        y: {
            type: 'linear' as const,
            min: 0,
            max: 100,
            title: {
                display: true,
                text: 'Price ($)',
                color: ink,
                font: { family: fonts, size: 12 },
            },
            ticks: {
                color: softInk,
                font: { family: fonts, size: 11 },
                stepSize: 20,
            },
            grid: { color: alpha(ink, 0.08) },
            border: { color: alpha(ink, 0.35) },
        },
    };
}

function tooltipConfig(
    title: (y: number, datasetIndex: number) => string,
    label: (x: number, y: number, datasetLabel: string, datasetIndex: number) => string,
) {
    return {
        backgroundColor: ink,
        titleColor: background,
        bodyColor: background,
        titleFont: { family: fonts, size: 13 },
        bodyFont: { family: fonts, size: 13 },
        padding: 12,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
            title: (items: TooltipItem<'line'>[]) =>
                title(items[0].parsed.y ?? 0, items[0].datasetIndex),
            label: (item: TooltipItem<'line'>) =>
            label(
                item.parsed.x ?? 0,
                item.parsed.y ?? 0,
                item.dataset.label ?? '',
                item.datasetIndex,
            ),
        },
    };
}

const hoverGuide: Plugin<'line'> = {
    id: 'hoverGuide',
    afterDatasetsDraw(chart) {
        const active = chart.tooltip?.getActiveElements() ?? [];
        if (active.length == 0) return;
        if (active[0].datasetIndex == 2) return;

        const { ctx, chartArea } = chart;
        const { x, y } = active[0].element;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = alpha(ink, 0.35);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, chartArea.bottom);
        ctx.moveTo(x, y);
        ctx.lineTo(chartArea.left, y);
        ctx.stroke();
        ctx.restore();
    },
};

const equilibriumMarker: Plugin<'line'> = {
    id: 'equilibriumMarker',
    beforeDatasetsDraw(chart) {
        const { ctx, scales } = chart;
        const xScale = scales.x;
        const yScale = scales.y;
        if (!xScale || !yScale) return;

        const px = xScale.getPixelForValue(50);
        const py = yScale.getPixelForValue(50);
        const x0 = xScale.getPixelForValue(0);
        const y0 = yScale.getPixelForValue(0);

        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = alpha(ink, 0.55);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, y0);
        ctx.moveTo(px, py);
        ctx.lineTo(x0, py);
        ctx.stroke();
        ctx.restore();
    },
    afterDatasetsDraw(chart) {
        const { ctx, scales } = chart;
        const xScale = scales.x;
        const yScale = scales.y;
        if (!xScale || !yScale) return;

        const px = xScale.getPixelForValue(50);
        const py = yScale.getPixelForValue(50);

        ctx.save();

        const active = chart.tooltip?.getActiveElements() ?? [];
        const hovered = active.some((el) => el.datasetIndex == 2);
        const radius = hovered ? 12 : 9;

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = accent2;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = ink;
        ctx.stroke();

        ctx.restore();
    },
};

function makeDemandConfig(): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Demand',
                    data: demandPoints,
                    borderColor: demand,
                    backgroundColor: alpha(demand, 0.12),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(5),
                    pointHoverRadius: edgeRadius(8),
                    pointBackgroundColor: background,
                    pointBorderColor: demand,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: demand,
                    pointHoverBorderColor: background,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
            legend: { display: false },
            tooltip: tooltipConfig(
                (y) => `Price $${y}`,
                (x) => `Buyers want ${x} units`,
            ),
            },
            scales: makeScales(),
        },
        plugins: [hoverGuide],
    };
}

function makeSupplyConfig(): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Supply',
                    data: supplyPoints,
                    borderColor: supply,
                    backgroundColor: alpha(supply, 0.14),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(5),
                    pointHoverRadius: edgeRadius(8),
                    pointBackgroundColor: background,
                    pointBorderColor: supply,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: supply,
                    pointHoverBorderColor: background,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
            legend: { display: false },
            tooltip: tooltipConfig(
                (y) => `Price $${y}`,
                (x) => `Sellers offer ${x} units`,
            ),
            },
            scales: makeScales('Quantity Supplied (units)'),
        },
        plugins: [hoverGuide],
    };
}

function makeEquilibriumConfig(): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Demand',
                    data: demandPoints,
                    borderColor: demand,
                    backgroundColor: alpha(demand, 0.10),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: demand,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: demand,
                    pointHoverBorderColor: background,
                },
                {
                    label: 'Supply',
                    data: supplyPoints,
                    borderColor: supply,
                    backgroundColor: alpha(supply, 0.12),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: supply,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: supply,
                    pointHoverBorderColor: background,
                },
                {
                    label: 'Equilibrium',
                    data: [{ x: 50, y: 50 }],
                    borderColor: 'transparent',
                    backgroundColor: 'transparent',
                    showLine: false,
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointHitRadius: 8,
                    pointBackgroundColor: accent2,
                    pointBorderColor: ink,
                    pointBorderWidth: 2,
                    pointHoverBackgroundColor: accent2,
                    pointHoverBorderColor: ink,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 9,
                        boxHeight: 9,
                        color: ink,
                        font: { family: fonts, size: 12 },
                        filter: (item) => item.text != 'Equilibrium',
                    },
                },
                tooltip: tooltipConfig(
                    (y, index) => (index == 2 ? 'Equilibrium' : `Price $${y}`),
                    (x, y, name, index) =>
                        index == 2
                            ? `${x} units, $${y}`
                            : `${name}: ${x} units`,
                ),
            },
            scales: makeScales('Quantity (units)'),
        },
        plugins: [hoverGuide, equilibriumMarker],
    };
}

function shiftedDemandPoints(shift: number): Point[] {
    const s = Math.max(-100, Math.min(100, shift));
    const points: Point[] = [];
    for (let x = -60; x <= 160; x += 20) {
        points.push({ x, y: 100 - (x - s) });
    }
    return points;
}

function makeDemandShiftConfig(
    getShift: () => number,
    label: string,
): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Original demand',
                    data: demandPoints,
                    borderColor: alpha(demand, 0.45),
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 3,
                    borderDash: [6, 5],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointHitRadius: 0,
                },
                {
                    label,
                    data: shiftedDemandPoints(getShift()),
                    borderColor: demand,
                    backgroundColor: alpha(demand, 0.12),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: demand,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: demand,
                    pointHoverBorderColor: background,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 9,
                        boxHeight: 9,
                        color: ink,
                        font: { family: fonts, size: 12 },
                    },
                },
                tooltip: tooltipConfig(
                    (y) => `Price $${y}`,
                    (x, _y, name) => `${name}: ${x} units`,
                ),
            },
            scales: makeScales(),
        },
        plugins: [hoverGuide],
    };
}

function shiftedSupplyPoints(offset: number): Point[] {
    const shift = Math.max(-100, Math.min(100, offset));
    const points: Point[] = [];
    for (let x = -60; x <= 160; x += 20) {
        points.push({ x, y: x - shift });
    }
    return points;
}

function makeSupplyShiftConfig(
    getShift: () => number,
    label: string,
    showLegend = true,
): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Original supply',
                    data: supplyPoints,
                    borderColor: alpha(supply, 0.45),
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 3,
                    borderDash: [6, 5],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointHitRadius: 0,
                },
                {
                    label,
                    data: shiftedSupplyPoints(getShift()),
                    borderColor: supply,
                    backgroundColor: alpha(supply, 0.12),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: supply,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: supply,
                    pointHoverBorderColor: background,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
                legend: {
                    display: showLegend,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 9,
                        boxHeight: 9,
                        color: ink,
                        font: { family: fonts, size: 12 },
                    },
                },
                tooltip: tooltipConfig(
                    (y) => `Price $${y}`,
                    (x, _y, name) => `${name}: ${x} units`,
                ),
            },
            scales: makeScales('Quantity Supplied (units)'),
        },
        plugins: [hoverGuide],
    };
}

function incomeShift(income: number): number {
    return ((income - 70000) / 50000) * 20;
}

function makeIncomeShiftConfig(getIncome: () => number): ChartConfiguration<'line'> {
    const appleShift = () => incomeShift(getIncome());
    const noodleShift = () => -incomeShift(getIncome());
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Organic apples (before)',
                    data: demandPoints,
                    borderColor: alpha(demand, 0.35),
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 2.5,
                    borderDash: [6, 5],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointHitRadius: 0,
                },
                {
                    label: 'Organic apples',
                    data: shiftedDemandPoints(appleShift()),
                    borderColor: demand,
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: demand,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: demand,
                    pointHoverBorderColor: background,
                },
                {
                    label: 'Instant noodles (before)',
                    data: demandPoints,
                    borderColor: alpha(ink, 0.35),
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 2.5,
                    borderDash: [6, 5],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointHitRadius: 0,
                },
                {
                    label: 'Instant noodles',
                    data: shiftedDemandPoints(noodleShift()),
                    borderColor: ink,
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: ink,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: ink,
                    pointHoverBorderColor: background,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 9,
                        boxHeight: 9,
                        color: ink,
                        font: { family: fonts, size: 12 },
                        filter: (item) => !item.text.includes('(before)'),
                    },
                },
                tooltip: tooltipConfig(
                    (y) => `Price $${y}`,
                    (x, _y, name) => `${name}: ${x} units`,
                ),
            },
            scales: makeScales(),
        },
        plugins: [hoverGuide],
    };
}

export function mountDemandChart(canvas: HTMLCanvasElement): ChartHandle {
    const chart = new Chart(canvas, makeDemandConfig());
    return { destroy: () => chart.destroy() };
}

export function mountSupplyChart(canvas: HTMLCanvasElement): ChartHandle {
    const chart = new Chart(canvas, makeSupplyConfig());
    return { destroy: () => chart.destroy() };
}

export function mountEquilibriumChart(canvas: HTMLCanvasElement): ChartHandle {
    const chart = new Chart(canvas, makeEquilibriumConfig());
    return { destroy: () => chart.destroy() };
}

export function mountDemandShiftChart(
    canvas: HTMLCanvasElement,
    initialShift: number,
    label: string,
): ChartHandle {
    let shift = initialShift;
    const chart = new Chart(canvas, makeDemandShiftConfig(() => shift, label));
    return {
        destroy: () => chart.destroy(),
        setValue: (next: number) => {
            shift = next;
            chart.data.datasets[1].data = shiftedDemandPoints(next);
            chart.update();
        },
    };
}

export function mountSupplyShiftChart(
    canvas: HTMLCanvasElement,
    initialShift: number,
    label: string,
    showLegend = true,
): ChartHandle {
    let shift = initialShift;
    const chart = new Chart(canvas, makeSupplyShiftConfig(() => shift, label, showLegend));
    return {
        destroy: () => chart.destroy(),
        setValue: (next: number) => {
            shift = next;
            chart.data.datasets[1].data = shiftedSupplyPoints(next);
            chart.update();
        },
    };
}

export function mountIncomeShiftChart(
    canvas: HTMLCanvasElement,
    initialIncome: number,
): ChartHandle {
    let income = initialIncome;
    const chart = new Chart(canvas, makeIncomeShiftConfig(() => income));
    return {
        destroy: () => chart.destroy(),
        setValue: (next: number) => {
            income = next;
            const appleShift = incomeShift(next);
            const noodleShift = -incomeShift(next);
            chart.data.datasets[1].data = shiftedDemandPoints(appleShift);
            chart.data.datasets[3].data = shiftedDemandPoints(noodleShift);
            chart.update();
        },
    };
}

export interface SandboxChartState {
    demandShift: number;
    supplyShift: number;
    ghost: Equilibrium | null;
}

const sandboxStates = new WeakMap<Chart, SandboxChartState>();

function roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function drawArrow(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 11;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 7), y2 - head * Math.sin(angle - Math.PI / 7));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 7), y2 - head * Math.sin(angle + Math.PI / 7));
    ctx.closePath();
    ctx.fill();
}

function drawPill(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    bounds: { left: number; right: number; top: number; bottom: number },
    bg: string,
    fg: string,
) {
    ctx.font = `12px ${fonts}`;
    const padX = 8;
    const h = 22;
    const w = ctx.measureText(text).width + padX * 2;
    const rx = Math.max(bounds.left + 4, Math.min(bounds.right - w - 4, x - w / 2));
    const ry = Math.max(bounds.top + 4, Math.min(bounds.bottom - h - 4, y - h / 2));
    roundRectPath(ctx, rx, ry, w, h, 8);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, rx + padX, ry + h / 2 + 0.5);
}

const sandboxOverlay: Plugin<'line'> = {
    id: 'sandboxOverlay',
    beforeDatasetsDraw(chart) {
        const state = sandboxStates.get(chart);
        if (!state) return;
        const { ctx, scales } = chart;
        const xScale = scales.x;
        const yScale = scales.y;
        if (!xScale || !yScale) return;

        const eq = sandboxEquilibrium(state.demandShift, state.supplyShift);
        const px = xScale.getPixelForValue(eq.q);
        const py = yScale.getPixelForValue(eq.p);
        const x0 = xScale.getPixelForValue(0);
        const y0 = yScale.getPixelForValue(0);

        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = alpha(ink, 0.55);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, y0);
        ctx.moveTo(px, py);
        ctx.lineTo(x0, py);
        ctx.stroke();

        if (state.ghost) {
            const gx = xScale.getPixelForValue(state.ghost.q);
            const gy = yScale.getPixelForValue(state.ghost.p);
            ctx.setLineDash([3, 5]);
            ctx.strokeStyle = alpha(ink, 0.28);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx, y0);
            ctx.moveTo(gx, gy);
            ctx.lineTo(x0, gy);
            ctx.stroke();
        }
        ctx.restore();
    },
    afterDatasetsDraw(chart) {
        const state = sandboxStates.get(chart);
        if (!state) return;
        const { ctx, chartArea, scales } = chart;
        const xScale = scales.x;
        const yScale = scales.y;
        if (!xScale || !yScale) return;

        const eq = sandboxEquilibrium(state.demandShift, state.supplyShift);
        const px = xScale.getPixelForValue(eq.q);
        const py = yScale.getPixelForValue(eq.p);

        ctx.save();

        if (state.ghost) {
            const gx = xScale.getPixelForValue(state.ghost.q);
            const gy = yScale.getPixelForValue(state.ghost.p);

            // Ghost of the previous equilibrium
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(gx, gy, 7, 0, Math.PI * 2);
            ctx.fillStyle = background;
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = alpha(ink, 0.55);
            ctx.stroke();

            const dx = px - gx;
            const dy = py - gy;
            const dist = Math.hypot(dx, dy);
            if (dist > 24) {
                const ux = dx / dist;
                const uy = dy / dist;
                ctx.strokeStyle = ink;
                ctx.fillStyle = ink;
                ctx.lineWidth = 2.5;
                drawArrow(ctx, gx + ux * 10, gy + uy * 10, px - ux * 14, py - uy * 14);

                const dP = eq.p - state.ghost.p;
                const dQ = eq.q - state.ghost.q;
                const parts: string[] = [];
                if (Math.abs(dP) > 0.01) parts.push(`P ${dP > 0 ? '↑' : '↓'} $${Math.abs(dP)}`);
                if (Math.abs(dQ) > 0.01) parts.push(`Q ${dQ > 0 ? '↑' : '↓'} ${Math.abs(dQ)}`);
                if (parts.length) {
                    const mx = (gx + px) / 2;
                    const my = (gy + py) / 2;
                    drawPill(
                        ctx,
                        parts.join('  ·  '),
                        mx - uy * 30,
                        my + ux * 30,
                        chartArea,
                        ink,
                        background,
                    );
                }
            }
        }

        drawPill(ctx, `P $${eq.p}`, chartArea.left + 34, py, chartArea, alpha(background, 0.92), ink);
        drawPill(ctx, `Q ${eq.q}`, px, chartArea.bottom - 16, chartArea, alpha(background, 0.92), ink);

        ctx.restore();
    },
};

function makeSandboxConfig(getState: () => SandboxChartState): ChartConfiguration<'line'> {
    const state = getState();
    const eq = sandboxEquilibrium(state.demandShift, state.supplyShift);
    return {
        type: 'line',
        data: {
            datasets: [
                {
                    label: 'Demand',
                    data: shiftedDemandPoints(state.demandShift),
                    borderColor: demand,
                    backgroundColor: alpha(demand, 0.10),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: demand,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: demand,
                    pointHoverBorderColor: background,
                },
                {
                    label: 'Supply',
                    data: shiftedSupplyPoints(state.supplyShift),
                    borderColor: supply,
                    backgroundColor: alpha(supply, 0.12),
                    fill: 'origin',
                    tension: 0,
                    borderWidth: 4,
                    pointRadius: edgeRadius(4),
                    pointHoverRadius: edgeRadius(7),
                    pointBackgroundColor: background,
                    pointBorderColor: supply,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: supply,
                    pointHoverBorderColor: background,
                },
                {
                    label: 'Equilibrium',
                    data: [{ x: eq.q, y: eq.p }],
                    borderColor: 'transparent',
                    backgroundColor: 'transparent',
                    showLine: false,
                    pointRadius: 9,
                    pointHoverRadius: 12,
                    pointHitRadius: 10,
                    pointBackgroundColor: accent2,
                    pointBorderColor: ink,
                    pointBorderWidth: 3,
                    pointHoverBackgroundColor: accent2,
                    pointHoverBorderColor: ink,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 9,
                        boxHeight: 9,
                        color: ink,
                        font: { family: fonts, size: 12 },
                        filter: (item) => item.text != 'Equilibrium',
                    },
                },
                tooltip: tooltipConfig(
                    (y, index) => (index == 2 ? 'Equilibrium' : `Price $${y}`),
                    (x, y, name, index) =>
                        index == 2 ? `${x} units, $${y}` : `${name}: ${x} units`,
                ),
            },
            scales: makeScales('Quantity (units)'),
        },
        plugins: [hoverGuide, sandboxOverlay],
    };
}

export function mountSandboxChart(canvas: HTMLCanvasElement): ChartHandle {
    let state: SandboxChartState = { demandShift: 0, supplyShift: 0, ghost: null };
    const chart = new Chart(canvas, makeSandboxConfig(() => state));
    sandboxStates.set(chart, state);
    return {
        destroy: () => chart.destroy(),
        setState: (next: SandboxChartState) => {
            state = next;
            sandboxStates.set(chart, next);
            const eq = sandboxEquilibrium(next.demandShift, next.supplyShift);
            chart.data.datasets[0].data = shiftedDemandPoints(next.demandShift);
            chart.data.datasets[1].data = shiftedSupplyPoints(next.supplyShift);
            chart.data.datasets[2].data = [{ x: eq.q, y: eq.p }];
            chart.update();
        },
    };
}
