import './style.css';
import { slides } from './slides';
import type { Slide, SliderSpec, ToggleOption } from './slides';
import {
    mountDemandChart,
    mountDemandShiftChart,
    mountEquilibriumChart,
    mountIncomeShiftChart,
    mountSandboxChart,
    mountSupplyChart,
    mountSupplyShiftChart,
} from './charts';
import type { ChartHandle } from './charts';
import { sandboxEquilibrium, sandboxFactors } from './sandbox';
import type { SandboxFactor } from './sandbox';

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

function toggleHtml(options: ToggleOption[]): string {
    return `
        <div class="toggle-panel" role="group">
            ${options
                .map(
                    (o, i) =>
                        `<button class="toggle-btn${i == 0 ? ' is-active' : ''}" type="button" data-index="${i}">${o.label}</button>`,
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
    if (day <= 26) return 'Demand is slowly falling since shoppers are waiting for Black Friday';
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
        if (slide.shift) {
            shift = slide.shift(values);
        } else if (slide.mode == 'market') {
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

function setupToggle(handle: ChartHandle, slide: Slide) {
    const buttons = stage.querySelectorAll<HTMLButtonElement>('.toggle-btn');
    const options = slide.toggle ?? [];
    const select = (index: number) => {
        buttons.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.index) == index));
        handle.setValue?.(options[index]?.shift ?? 0);
    };
    buttons.forEach((b) => {
        b.addEventListener('click', () => select(Number(b.dataset.index)));
    });
    select(0);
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

function sandboxGraphHtml(zone: 'before' | 'after', title: string, sub: string): string {
    return `
        <div class="sandbox-graph" data-zone="${zone}">
            <div class="sandbox-graph-head">
                <span class="sandbox-graph-title">${title}</span>
                <span class="sandbox-graph-sub">${sub}</span>
            </div>
            <div class="chart-card sandbox-drop" data-zone="${zone}">
                <canvas id="sandbox-chart-${zone}" aria-label="${title} graph"></canvas>
                <div class="sandbox-drop-hint">Drop here</div>
            </div>
            <div class="sandbox-applied" data-applied="${zone}"></div>
            <div class="sandbox-eq" data-eq="${zone}"></div>
        </div>
    `;
}

function sandboxHtml(): string {
    const demandFactors = sandboxFactors.filter((f) => f.curve == 'demand');
    const supplyFactors = sandboxFactors.filter((f) => f.curve == 'supply');
    const chip = (f: SandboxFactor) => `
        <div class="factor-chip factor-chip--${f.curve}" role="button" tabindex="0" draggable="true" data-factor="${f.id}" title="${f.note}">
            <span class="factor-dot"></span>${f.label}
        </div>
    `;
    return `
        <div class="sandbox">
            <div class="sandbox-factors">
                <div class="sandbox-factors-head">
                    <span class="sandbox-factors-title">Drag a factor onto a graph</span>
                    <button class="sandbox-reset" type="button" id="sandbox-reset">Reset</button>
                </div>
                <div class="sandbox-factor-groups">
                    <div class="sandbox-factor-group">
                        <span class="sandbox-factor-group-title">Demand shifters</span>
                        <div class="factor-chips">${demandFactors.map(chip).join('')}</div>
                    </div>
                    <div class="sandbox-factor-group">
                        <span class="sandbox-factor-group-title">Supply shifters</span>
                        <div class="factor-chips">${supplyFactors.map(chip).join('')}</div>
                    </div>
                </div>
            </div>
            <div class="sandbox-graphs">
                ${sandboxGraphHtml('before', 'Before', 'Starting market')}
                ${sandboxGraphHtml('after', 'After', 'Ending market')}
            </div>
        </div>
    `;
}

function setupSandbox(): ChartHandle {
    const beforeCanvas = stage.querySelector<HTMLCanvasElement>('#sandbox-chart-before')!;
    const afterCanvas = stage.querySelector<HTMLCanvasElement>('#sandbox-chart-after')!;
    const beforeHandle = mountSandboxChart(beforeCanvas);
    const afterHandle = mountSandboxChart(afterCanvas);

    const state: Record<'before' | 'after', string[]> = { before: [], after: [] };
    const factorMap = new Map(sandboxFactors.map((f) => [f.id, f]));

    const shifts = (ids: string[]) => {
        let demand = 0;
        let supply = 0;
        for (const id of ids) {
            const f = factorMap.get(id);
            if (!f) continue;
            if (f.curve == 'demand') demand += f.shift;
            else supply += f.shift;
        }
        return {
            demand: Math.max(-40, Math.min(40, demand)),
            supply: Math.max(-40, Math.min(40, supply)),
        };
    };

    const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

    function renderApplied(zone: 'before' | 'after') {
        const element = stage.querySelector<HTMLElement>(`[data-applied="${zone}"]`);
        if (!element) return;
        if (state[zone].length == 0) {
            element.innerHTML = `<span class="sandbox-applied-empty">No factors yet</span>`;
            return;
        }
        element.innerHTML = state[zone]
            .map((id) => {
                const f = factorMap.get(id)!;
                return `<span class="applied-chip applied-chip--${f.curve}">${f.label}<button class="applied-remove" type="button" data-zone="${zone}" data-factor="${id}" aria-label="Remove ${f.label}">×</button></span>`;
            })
            .join('');
        element.querySelectorAll<HTMLButtonElement>('.applied-remove').forEach((btn) => {
            btn.addEventListener('click', () => {
                const z = btn.dataset.zone as 'before' | 'after';
                const id = btn.dataset.factor!;
                state[z] = state[z].filter((x) => x != id);
                render();
            });
        });
    }

    function renderEq(
        zone: 'before' | 'after',
        eq: { q: number; p: number },
        ghost: { q: number; p: number } | null,
    ) {
        const element = stage.querySelector<HTMLElement>(`[data-eq="${zone}"]`);
        if (!element) return;
        let html = `<div class="eq-line"><span class="eq-dot"></span>Equilibrium: <strong>Q ${fmt(eq.q)}</strong> · <strong>P $${fmt(eq.p)}</strong></div>`;
        if (ghost) {
            const dP = eq.p - ghost.p;
            const dQ = eq.q - ghost.q;
            const parts: string[] = [];
            if (Math.abs(dP) > 0.01) parts.push(`P ${dP > 0 ? '↑' : '↓'} $${fmt(Math.abs(dP))}`);
            if (Math.abs(dQ) > 0.01) parts.push(`Q ${dQ > 0 ? '↑' : '↓'} ${fmt(Math.abs(dQ))}`);
            html += `<div class="eq-change">Change from before: ${
                parts.length
                    ? parts.map((p) => `<strong>${p}</strong>`).join(' · ')
                    : '<strong>no change</strong>'
            }</div>`;
        }
        element.innerHTML = html;
    }

    function render() {
        const before = shifts(state.before);
        const after = shifts(state.after);
        const beforeEQ = sandboxEquilibrium(before.demand, before.supply);
        const AfterEQ = sandboxEquilibrium(after.demand, after.supply);

        beforeHandle.setState?.({ demandShift: before.demand, supplyShift: before.supply, ghost: null });
        afterHandle.setState?.({ demandShift: after.demand, supplyShift: after.supply, ghost: beforeEQ });

        renderApplied('before');
        renderApplied('after');
        renderEq('before', beforeEQ, null);
        renderEq('after', AfterEQ, beforeEQ);
    }

    function apply(zone: 'before' | 'after', id: string) {
        if (!factorMap.has(id)) return;
        if (state[zone].includes(id)) return;
        state[zone].push(id);
        render();
    }

    stage.querySelectorAll<HTMLElement>('.factor-chip').forEach((chip) => {
        const id = chip.dataset.factor!;
        chip.addEventListener('dragstart', (e) => {
            e.dataTransfer?.setData('text/plain', id);
            if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
            chip.classList.add('is-dragging');
        });
        chip.addEventListener('dragend', () => chip.classList.remove('is-dragging'));
        chip.addEventListener('click', () => {
            if (state.after.includes(id)) {
                state.after = state.after.filter((x) => x != id);
                render();
            } else {
                apply('after', id);
            }
        });
        chip.addEventListener('keydown', (e) => {
            if (e.key == 'Enter' || e.key == ' ') {
                e.preventDefault();
                if (state.after.includes(id)) {
                    state.after = state.after.filter((x) => x != id);
                    render();
                } else {
                    apply('after', id);
                }
            }
        });
    });

    stage.querySelectorAll<HTMLElement>('.sandbox-drop').forEach((zoneEl) => {
        const zone = zoneEl.dataset.zone as 'before' | 'after';
        zoneEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
            zoneEl.classList.add('is-dragover');
        });
        zoneEl.addEventListener('dragleave', (e) => {
            const related = e.relatedTarget as Node | null;
            if (related && zoneEl.contains(related)) return;
            zoneEl.classList.remove('is-dragover');
        });
        zoneEl.addEventListener('drop', (e) => {
            e.preventDefault();
            zoneEl.classList.remove('is-dragover');
            const id = e.dataTransfer?.getData('text/plain');
            if (id) apply(zone, id);
        });
    });

    stage.querySelector<HTMLButtonElement>('#sandbox-reset')?.addEventListener('click', () => {
        state.before = [];
        state.after = [];
        render();
    });

    render();

    return {
        destroy: () => {
            beforeHandle.destroy();
            afterHandle.destroy();
        },
    };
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
        if (slide.multiChart) {
            visualParts.push(
                `<div class="multi-chart">${slide.multiChart
                    .map((m, i) => 
                        `<div class="multi-chart-item">
                            <div class="chart-card"><canvas id="slide-chart-${i}" aria-label="${m.label} graph"></canvas></div>
                            <p class="multi-chart-label">${m.label}</p>
                        </div>`,
                    ).join('')}
                </div>`,
            );
        } else {
            visualParts.push(
                '<div class="chart-card"><canvas id="slide-chart" aria-label="Interactive graph"></canvas></div>',
            );
        }
        if (slide.sliders) {
            visualParts.push(slidersHtml(slide.sliders));
        }
        if (slide.calendar) {
            visualParts.push(calendarHtml());
        }
        if (slide.toggle) {
            visualParts.push(toggleHtml(slide.toggle));
        }
    }
    if (slide.sandbox) {
        visualParts.push(sandboxHtml());
    }
    if (slide.visual) {
        visualParts.push(slide.visual);
    }

    stage.innerHTML = `
        <section class="slide slide--${theme}${slide.multiChart ? ' slide--multi' : ''}${slide.sandbox ? ' slide--sandbox' : ''}">
            <div class="slide-copy">
            ${slide.kicker ? `<p class="kicker">${slide.kicker}</p>` : ''}
            ${slide.title ? `<h1 class="slide-title">${slide.title}</h1>` : ''}
            <div class="slide-body">${slide.body ?? ''}</div>
            </div>
            <div class="slide-visual${slide.sliders || slide.calendar || slide.toggle || slide.multiChart ? ' has-controls' : ''}">${visualParts.join('')}</div>
        </section>
    `;

    if (slide.chart) {
        if (slide.multiChart) {
            const handles = slide.multiChart
                .map((m, i) => {
                    const canvas = stage.querySelector<HTMLCanvasElement>(`#slide-chart-${i}`);
                    return canvas ? mountSupplyShiftChart(canvas, m.shift, m.label, false) : null;
                })
                .filter((h): h is ChartHandle => h != null);
            destroyChart = { destroy: () => handles.forEach((h) => h.destroy()) };
        } else {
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
                } else if (slide.chart == 'supplyShift') {
                    const handle = mountSupplyShiftChart(canvas, slide.fixedShift ?? 0, slide.label ?? 'Supply');
                    destroyChart = handle;
                    if (slide.toggle) setupToggle(handle, slide);
                    else if (slide.sliders) setupSliders(handle, slide);
                } else if (slide.chart == 'incomeShift') {
                    const handle = mountIncomeShiftChart(canvas, 60000);
                    destroyChart = handle;
                    setupIncomeSlider(handle);
                }
            }
        }
    }

    if (slide.sandbox) {
        destroyChart = setupSandbox();
    }

    const slideElement = stage.querySelector<HTMLElement>('.slide');
    if (slideElement) {
        void slideElement.offsetWidth;
        slideElement.classList.add('is-in');
    }
}

function goTo(index: number) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    renderSlide(current);
    updateChrome();
}

function updateChrome() {
    prevBtn.disabled = current == 0;
    nextBtn.disabled = current == slides.length - 1;
    nextBtn.textContent = current == slides.length - 1 ? 'Done!' : 'Next →';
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
