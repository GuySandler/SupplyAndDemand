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

export interface ToggleOption {
    label: string;
    shift: number;
}

export interface MultiChartSpec {
    label: string;
    shift: number;
}

export interface Slide {
    kicker?: string;
    title?: string;
    body?: string;
    visual?: string;
    theme?: 'demand' | 'supply' | 'neutral';
    chart?: 'demand' | 'supply' | 'equilibrium' | 'demandShift' | 'supplyShift' | 'incomeShift';
    label?: string;
    mode?: 'market' | 'taste';
    shift?: (values: Record<string, number>) => number;
    sliders?: SliderSpec[];
    calendar?: boolean;
    toggle?: ToggleOption[];
    fixedShift?: number;
    multiChart?: MultiChartSpec[];
    image?: string;
    imageAlt?: string;
    sandbox?: boolean;
}

const slideCount = 16;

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
            <p>If your jam becomes more trendy, demand shifts <strong>right</strong>.</p>
            <p>If the trend fades, demand shifts <strong>left</strong>.</p>
            <p class="slide-hint">Slide to change how trendy your jam is.</p>
        `,
        chart: 'demandShift',
        label: 'Your jam',
        mode: 'taste',
        sliders: [
            { id: 'trend', label: 'Trendiness of your jam', min: 0, max: 100, value: 70, minLabel: 'Not trendy', maxLabel: 'Very trendy' },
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

const supplyShifterSlides: Slide[] = [
    {
        kicker: 'Supply Shifters',
        title: 'What Impacts Supply?',
        theme: 'supply',
        body: `
            <p>Price isn't the only thing that changes how much sellers produce. Other factors can shift the whole supply curve.</p>
            <p>When supply increases, the curve shifts right. When supply decreases, it shifts left.</p>
        `,
        visual: `
            <ul class="factor-list">
                <li><span class="factor-num">1</span> Taxes &amp; subsidies</li>
                <li><span class="factor-num">2</span> Expectations</li>
                <li><span class="factor-num">3</span> Number of sellers</li>
                <li><span class="factor-num">4</span> Technology</li>
                <li><span class="factor-num">5</span> Input prices</li>
                <li><span class="factor-num">6</span> Nature</li>
            </ul>
        `,
    },
    {
        kicker: 'Supply Shifter',
        title: 'Taxes & Subsidies',
        theme: 'supply',
        body: `
            <p>A <strong>tax</strong> raises the cost of producing each jar, so sellers offer less at every price and supply shifts <strong>left</strong>.</p>
            <p>A <strong>subsidy</strong> lowers the cost, so supply shifts <strong>right</strong>.</p>
            <p class="slide-hint">Slide to change the tax on strawberry jam.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        shift: (v) => -(v.tax - 25) * 0.4,
        sliders: [
            {
                id: 'tax',
                label: 'Tax on strawberry jam',
                min: 0,
                max: 100,
                value: 25,
                minLabel: 'No Tax',
                maxLabel: 'High tax',
                format: (v) => `${v}%`,
            },
        ],
    },
    {
        kicker: 'Supply Shifter',
        title: 'Expectations',
        theme: 'supply',
        body: `
            <p>If sellers expect the price to rise soon, they hold back stock to sell later, so supply shifts <strong>left</strong> today.</p>
            <p>Diamonds, for example, are often held back by sellers (like De Beers) to keep the price high.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        fixedShift: -25,
    },
    {
        kicker: 'Supply Shifter',
        title: 'Number of Sellers',
        theme: 'supply',
        body: `
            <p>More sellers in the market means more jars offered at every price, so supply shifts <strong>right</strong>.</p>
            <p>If sellers leave the market, supply shifts <strong>left</strong>.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        shift: (v) => (v.sellers - 50) * 0.4,
        sliders: [
            { id: 'sellers', label: 'Number of jam sellers', min: 1, max: 100, value: 50, minLabel: 'Few', maxLabel: 'Many' },
        ],
    },
    {
        kicker: 'Supply Shifter',
        title: 'Technology',
        theme: 'supply',
        body: `
            <p>Better technology makes production cheaper and faster, so sellers can offer more at every price and supply shifts <strong>right</strong>.</p>
            <p>An example of this is the evolution of the printing industry from hand scribes to the printing press to digital printing.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        multiChart: [
            { label: 'Hand scribes', shift: 0 },
            { label: 'Printing press', shift: 20 },
            { label: 'Digital printing', shift: 40 },
        ],
    },
    {
        kicker: 'Supply Shifter',
        title: 'Input Prices',
        theme: 'supply',
        body: `
            <p>Inputs are the things used to make the good. If the price of strawberries rises, making jam costs more, so supply shifts <strong>left</strong>.</p>
            <p>If input prices fall, supply shifts <strong>right</strong>.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        shift: (v) => -(v.input - 5) * 4,
        sliders: [
            {
                id: 'input',
                label: 'Price of strawberries',
                min: 0.01,
                max: 10,
                step: 0.01,
                value: 5,
                minLabel: '$0.01/lb',
                maxLabel: '$10/lb',
                format: (v) => `$${v.toFixed(2)}/lb`,
            },
        ],
    },
    {
        kicker: 'Supply Shifter',
        title: 'Nature',
        theme: 'supply',
        body: `
            <p>Weather and natural conditions affect how much can be produced.</p>
            <p>In 2022, <strong>Hurricane Ian</strong> tore through Florida's orange groves and destroyed much of the crop. With fewer oranges to pick, orange supply shifted <strong>left</strong>.</p>
        `,
        chart: 'supplyShift',
        label: 'Supply',
        toggle: [
            { label: 'Before storm', shift: 0 },
            { label: 'After storm', shift: -25 },
        ],
    },
];

const sandboxSlide: Slide = {
    kicker: 'Sandbox',
    title: 'Try It Yourself',
    theme: 'neutral',
    body: `
        <p>Thanks for exploring! Now you can use your new knowledge to create your own supply and demand scenarios!</p>
        <p>Drag any factor onto the before or after graphs to shift demand or supply.</p>
        <p>Watch the equilibrium point move and see how price and quantity change.</p>
    `,
    sandbox: true,
};

export const slides: Slide[] = [
    ...introSlides,
    ...demandShifterSlides,
    ...supplyShifterSlides,
    sandboxSlide,
    ...Array.from(
        { length: slideCount - introSlides.length - demandShifterSlides.length - supplyShifterSlides.length - 1 },
        () => ({}),
    ),
];
