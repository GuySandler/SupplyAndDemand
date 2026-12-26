import './style.css';
import { slides } from './slides';
import { mountDemandChart, mountEquilibriumChart, mountSupplyChart } from './charts';

const app = document.querySelector<HTMLDivElement>('#app')!;

let current = 0;
let destroyChart: (() => void) | null = null;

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

function renderSlide(index: number) {
    destroyChart?.();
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
            <div class="slide-visual">${visualParts.join('')}</div>
        </section>
    `;

    if (slide.chart) {
        const canvas = stage.querySelector<HTMLCanvasElement>('#slide-chart');
        if (canvas) {
            if (slide.chart == 'demand') destroyChart = mountDemandChart(canvas);
            else if (slide.chart == 'supply') destroyChart = mountSupplyChart(canvas);
            else destroyChart = mountEquilibriumChart(canvas);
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
