export interface Slide {
    kicker?: string;
    title?: string;
    body?: string;
    visual?: string;
    theme?: 'demand' | 'supply' | 'neutral';
    chart?: 'demand' | 'supply' | 'equilibrium';
    image?: string;
    imageAlt?: string;
}

const slideCount = 3;

const introSlides: Slide[] = [
    {
        kicker: 'Intro',
        title: 'What is Demand?',
        theme: 'demand',
        body: `
            <p><strong>Demand</strong> is how much of a good people are able and willing to buy.</p>
            <p>When the price is high, buyers want less. When the price drops, buyers want more. That's why the demand curve slopes downward.</p>
            <p>In reality the curve is a bit curved, but for simplicity we often represent it as a straight line.</p>
            <p class="slide-hint">Hover over the points on the graph to see how many units buyers want at each price.</p>
        `,
        chart: 'demand',
    },
    {
        kicker: 'Intro',
        title: 'What is Supply?',
        theme: 'supply',
        body: `
            <p><strong>Supply</strong> is how much of a good sellers are able and willing to produce and sell at each price.</p>
            <p>When the price is high, sellers are motivated to produce more. When the price is low, they produce less. That's why the supply curve slopes upward.</p>
            <p class="slide-hint">Hover over the points on the graph to see how many units sellers offer at each price.</p>
        `,
        chart: 'supply',
    },
    {
        kicker: 'Intro',
        title: 'Our Graph: Supply vs Demand',
        theme: 'neutral',
        body: `
            <p>Put both curves on the same graph and they cross at one important point: the <strong>equilibrium</strong>.</p>
            <p>At P = $50 and Q = 50 units, the amount buyers want equals the amount sellers offer.</p>
            <p>Above equilibrium, supply exceeds demand (surplus). Below it, demand exceeds supply (shortage).</p>
            <p class="slide-hint">Hover over the curves to explore.</p>
        `,
        chart: 'equilibrium',
    },
];

export const slides: Slide[] = [
  ...introSlides,
  ...Array.from({ length: slideCount - introSlides.length }, () => ({})),
];
