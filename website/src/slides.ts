// image
import angryEmoji from './assets/3dangry_nobg.png';

export interface SliderSpec {
    id: string;
    label: string;
    min: number;
    max: number;
    step?: number;
    value: number;
    minLabel?: string;
    maxLabel?: string;
    format?: (value: number) => string;
}

export interface Slide {
    kicker?: string;
    title?: string;
    body?: string;
    visual?: string;
    theme?: 'demand' | 'supply' | 'neutral';
    chart?: 'demand' | 'supply' | 'equilibrium' | 'demandShift' | 'incomeShift';
    label?: string;
    mode?: 'market' | 'taste';
    sliders?: SliderSpec[];
    calendar?: boolean;
    image?: string;
    imageAlt?: string;
}

const slideCount = 8;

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

const demandShifterSlides: Slide[] = [
    {
        kicker: 'Demand Shifters',
        title: 'What Impacts Demand?',
        theme: 'demand',
        body: `
            <p>Price isn't the only thing that changes how much people buy. Other factors can shift the demand curve.</p>
            <p>There are many factors, but we'll focus on four of the most important ones.</p>
        `,
        visual: `
            <ul class="factor-list">
                <li><span class="factor-num">1</span> Market size &amp; related goods</li>
                <li><span class="factor-num">2</span> Income</li>
                <li><span class="factor-num">3</span> Taste / consumer preference</li>
                <li><span class="factor-num">4</span> Expectations of price</li>
            </ul>
        `,
    },
    {
        kicker: 'Demand Shifter',
        title: 'Market Size & Related Goods',
        theme: 'demand',
        body: `
            <p>Imagine You sell <strong>strawberry jam</strong>.</p>
            <p><strong>Bread</strong> is a complementary good, so when bread demand is high, people buy more jam too.</p>
            <p><strong>Raspberry jam</strong> is a substitute, so if its price is lower people will switch to your competition <img class="emoji" src="${angryEmoji}" alt="Angry face grrrr" /></p>
        `,
        chart: 'demandShift',
        label: 'Strawberry jam',
        mode: 'market',
        sliders: [
            { id: 'bread', label: 'Bread demand', min: 0, max: 100, value: 70, minLabel: 'Low', maxLabel: 'High' },
            { id: 'raspberry', label: 'Raspberry jam (your competition) price', min: 0, max: 100, value: 70, minLabel: 'Low', maxLabel: 'High' },
        ],
    },
    {
        kicker: 'Demand Shifter',
        title: 'Income',
        theme: 'demand',
        body: `
            <p>There are 2 types of goods: <strong>normal goods</strong> and <strong>inferior goods</strong>.</p>
            <p>When income increases, demand for <strong>normal goods</strong> increases (like organic apples).</p>
            <p>When income increases, demand for <strong>inferior goods</strong> decreases (like instant noodles).</p>
            <p class="slide-hint">For scale: US median household income was about $83,730 in 2024 (US Census Bureau). The curve shift here is illustrative, not measured.</p>
        `,
        chart: 'incomeShift',
        sliders: [
            {
                id: 'income',
                label: 'Average income',
                min: 20000,
                max: 120000,
                step: 1000,
                value: 60000,
                minLabel: '$20k',
                maxLabel: '$120k',
                format: (v) => `$${v.toLocaleString('en-US')}`,
            },
        ],
    },
    {
        kicker: 'Demand Shifter',
        title: 'Taste & Preference',
        theme: 'demand',
        body: `
            <p>If <strong>Labubus</strong> become more trendy, demand shifts <strong>right</strong>.</p>
            <p>If the trend fades, demand shifts <strong>left</strong>.</p>
            <p class="slide-hint">Slide to change how trendy Labubus are.</p>
        `,
        chart: 'demandShift',
        label: 'Labubus',
        mode: 'taste',
        sliders: [
            { id: 'trend', label: 'Trendiness of Labubus', min: 0, max: 100, value: 70, minLabel: 'Not trendy', maxLabel: 'Very trendy' },
        ],
    },
    {
        kicker: 'Demand Shifter',
        title: 'Expectations of Price',
        theme: 'demand',
        body: `
            <p>If buyers expect the price to rise soon, they buy now and demand shifts <strong>right</strong>.</p>
            <p>If they expect a sale (like Black Friday), they wait and demand shifts <strong>left</strong>.</p>
            <p class="slide-hint">Click a day in November to see how expectations change demand as it approaches Black Friday.</p>
        `,
        chart: 'demandShift',
        label: 'Demand',
        calendar: true,
    },
];

export const slides: Slide[] = [
    ...introSlides,
    ...demandShifterSlides,
    ...Array.from(
        { length: slideCount - introSlides.length - demandShifterSlides.length },
        () => ({}),
    ),
];
