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
import type { ChartConfiguration, Plugin, TooltipItem } from 'chart.js';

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

export interface ChartHandle {
    destroy: () => void;
    setValue?: (value: number) => void;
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

function makeScales() {
    return {
        x: {
            type: 'linear' as const,
            min: 0,
            max: 100,
            title: {
                display: true,
                text: 'Quantity Demand(units)',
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 5,
                    pointHoverRadius: 8,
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 5,
                    pointHoverRadius: 8,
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
            scales: makeScales(),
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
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
            scales: makeScales(),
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
                    tension: 0.35,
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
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
                    tension: 0.35,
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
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
                    tension: 0.35,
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
                    tension: 0.35,
                    borderWidth: 4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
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
