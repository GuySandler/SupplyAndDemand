import './style.css';
import { slides } from './slides';
import type { Slide, SliderSpec } from './slides';
import {
    mountDemandChart,
    mountDemandShiftChart,
    mountEquilibriumChart,
    mountIncomeShiftChart,
    mountSupplyChart,
} from './charts';
import type { ChartHandle } from './charts';

const app = document.querySelector<HTMLDivElement>('#app')!;

let current = 0;
let destroyChart: ChartHandle | null = null;

app.innerHTML = `
    <div class="explorable">
        <header class="topbar">
            <div class="brand">
            <span class="brand-name">Supply &amp; Demand</span>
            </div>
            <div class="progress" aria-hidden="true">
            <div class="progress-fill"></div>
            </div>
            <div class="counter"><span class="counter-now">1</span> / ${slides.length}</div>
        </header>

        <main class="stage" id="stage"></main>

        <footer class="nav">
            <button class="btn btn--ghost" id="prev" type="button">Previous</button>
            <button class="btn btn--primary" id="next" type="button">Next</button>
        </footer>
    </div>
`;

const stage = document.querySelector<HTMLElement>('#stage')!;
const prevBtn = document.querySelector<HTMLButtonElement>('#prev')!;
const nextBtn = document.querySelector<HTMLButtonElement>('#next')!;
const progressFill = document.querySelector<HTMLElement>('.progress-fill')!;
const counterNow = document.querySelector<HTMLElement>('.counter-now')!;

function slidersHtml(sliders: SliderSpec[]): string {
    return `
        <div class="control-panel">
            ${sliders
                .map(
                    (s) => `
                <div class="slider-row">
                    <div class="slider-head">
                        <label for="slider-${s.id}">${s.label}</label>
                        <span class="slider-value" id="slider-${s.id}-value">${s.format ? s.format(s.value) : s.value}</span>
                    </div>
                    <input type="range" id="slider-${s.id}" data-id="${s.id}" min="${s.min}" max="${s.max}" step="${s.step ?? 1}" value="${s.value}" />
                    ${
                        s.minLabel || s.maxLabel
                            ? `<div class="slider-ends"><span>${s.minLabel ?? ''}</span><span>${s.maxLabel ?? ''}</span></div>`
                            : ''
                    }
                </div>
            `,
                )
                .join('')}
        </div>
    `;
}

function calendarHtml(): string {
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const header = weekdays.map((d) => `<span class="cal-weekday">${d}</span>`).join('');
    const days = Array.from({ length: 30 }, (_, i) => {
        const day = i + 1;
        const isBf = day == 27;
        return `<button class="cal-day${isBf ? ' is-bf' : ''}" data-day="${day}" type="button">${day}${
            isBf ? '<span class="cal-bf">Black Friday</span>' : ''
        }</button>`;
    }).join('');
    return `
        <div class="calendar-panel">
            <div class="calendar-head">
                <span class="calendar-month">November</span>
                <span class="calendar-status" id="calendar-status">Normal demand</span>
            </div>
            <div class="calendar-grid">
                ${header}
                ${days}
            </div>
        </div>
    `;
}

function expectationShift(day: number): number {
    if (day <= 10) return 0;
    if (day <= 26) return -20 * ((day - 10) / 16);
    if (day == 27) return 25;
    return 25 * (1 - (day - 27) / 3);
}

function expectationStatus(day: number): string {
    if (day <= 10) return 'Normal demand';
    if (day <= 26) return 'Demand is slowly falling — shoppers are waiting for Black Friday';
    if (day == 27) return 'Black Friday! Demand is high';
    return 'Demand is slowly returning to normal';
}

function setupSliders(handle: ChartHandle, slide: Slide) {
    const inputs = stage.querySelectorAll<HTMLInputElement>('.slider-row input[type="range"]');
    const values: Record<string, number> = {};
    const specs = new Map((slide.sliders ?? []).map((s) => [s.id, s]));
    inputs.forEach((input) => {
        const id = input.dataset.id!;
        values[id] = Number(input.value);
        const valueEl = stage.querySelector<HTMLElement>(`#slider-${id}-value`);
        const spec = specs.get(id);
        input.addEventListener('input', () => {
            values[id] = Number(input.value);
            if (valueEl) valueEl.textContent = spec?.format ? spec.format(Number(input.value)) : input.value;
            update();
        });
    });

    function update() {
        let shift = 0;
        if (slide.mode == 'market') {
            const bread = values.bread ?? 50;
            const raspberry = values.raspberry ?? 50;
            shift = (bread - 50 + (raspberry - 50)) * 0.4;
        } else if (slide.mode == 'taste') {
            const trend = values.trend ?? 50;
            shift = (trend - 50) * 0.4;
        }
        handle.setValue?.(shift);
    }

    update();
}

function setupIncomeSlider(handle: ChartHandle) {
    const input = stage.querySelector<HTMLInputElement>('.slider-row input[type="range"]');
    if (!input) return;
    const valueEl = stage.querySelector<HTMLElement>('#slider-income-value');
    const update = () => {
        const value = Number(input.value);
        if (valueEl) valueEl.textContent = `$${value.toLocaleString('en-US')}`;
        handle.setValue?.(value);
    };
    input.addEventListener('input', update);
    update();
}

function setupCalendar(handle: ChartHandle) {
    const days = stage.querySelectorAll<HTMLButtonElement>('.cal-day');
    const statusEl = stage.querySelector<HTMLElement>('#calendar-status');
    const select = (day: number) => {
        days.forEach((d) => d.classList.toggle('is-active', Number(d.dataset.day) == day));
        if (statusEl) statusEl.textContent = expectationStatus(day);
        handle.setValue?.(expectationShift(day));
    };
    days.forEach((d) => {
        d.addEventListener('click', () => select(Number(d.dataset.day)));
    });
    select(1);
}

function renderSlide(index: number) {
    destroyChart?.destroy();
    destroyChart = null;

    const slide = slides[index];
    const theme = slide.theme ?? 'neutral';

    const visualParts: string[] = [];
    if (slide.image) {
        visualParts.push(
            `<img class="slide-illustration" src="${slide.image}" alt="${slide.imageAlt ?? ''}" />`,
        );
    }
    if (slide.chart) {
        visualParts.push(
            `<div class="chart-card"><canvas id="slide-chart" aria-label="Interactive graph"></canvas></div>`,
        );
        if (slide.sliders) {
            visualParts.push(slidersHtml(slide.sliders));
        }
        if (slide.calendar) {
            visualParts.push(calendarHtml());
        }
    }
    if (slide.visual) {
        visualParts.push(slide.visual);
    }

    stage.innerHTML = `
        <section class="slide slide--${theme}">
            <div class="slide-copy">
            ${slide.kicker ? `<p class="kicker">${slide.kicker}</p>` : ''}
            ${slide.title ? `<h1 class="slide-title">${slide.title}</h1>` : ''}
            <div class="slide-body">${slide.body ?? ''}</div>
            </div>
            <div class="slide-visual${slide.sliders || slide.calendar ? ' has-controls' : ''}">${visualParts.join('')}</div>
        </section>
    `;

    if (slide.chart) {
        const canvas = stage.querySelector<HTMLCanvasElement>('#slide-chart');
        if (canvas) {
            if (slide.chart == 'demand') destroyChart = mountDemandChart(canvas);
            else if (slide.chart == 'supply') destroyChart = mountSupplyChart(canvas);
            else if (slide.chart == 'equilibrium') destroyChart = mountEquilibriumChart(canvas);
            else if (slide.chart == 'demandShift') {
                const handle = mountDemandShiftChart(canvas, 0, slide.label ?? 'Demand');
                destroyChart = handle;
                if (slide.calendar) setupCalendar(handle);
                else if (slide.sliders) setupSliders(handle, slide);
            } else if (slide.chart == 'incomeShift') {
                const handle = mountIncomeShiftChart(canvas, 60000);
                destroyChart = handle;
                setupIncomeSlider(handle);
            }
        }
    }

    requestAnimationFrame(() => {
        stage.querySelector('.slide')?.classList.add('is-in');
    });
}

function goTo(index: number) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    renderSlide(current);
    updateChrome();
}

function updateChrome() {
    prevBtn.disabled = current == 0;
    nextBtn.disabled = current == slides.length - 1;
    nextBtn.textContent = current == slides.length - 1 ? 'Done ✓' : 'Next →';
    counterNow.textContent = String(current + 1);
    progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;
}

prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

document.addEventListener('keydown', (e) => {
    if (e.key == 'ArrowRight') goTo(current + 1);
    if (e.key == 'ArrowLeft') goTo(current - 1);
});

goTo(0);
