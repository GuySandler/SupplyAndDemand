export interface SandboxFactor {
    id: string;
    label: string;
    curve: 'demand' | 'supply';
    shift: number;
    note: string;
}

export interface Equilibrium {
    q: number;
    p: number;
}

export function sandboxEquilibrium(demandShift: number, supplyShift: number): Equilibrium {
    return {
        q: 50 + (demandShift + supplyShift) / 2,
        p: 50 + (demandShift - supplyShift) / 2,
    };
}

export const sandboxFactors: SandboxFactor[] = [
    // demand
    {
        id: 'income-up',
        label: 'Income rises',
        curve: 'demand',
        shift: 20,
        note: 'Normal good: buyers can afford more, so demand shifts right.',
    },
    {
        id: 'income-down',
        label: 'Income falls',
        curve: 'demand',
        shift: -20,
        note: 'Normal good: buyers can afford less, so demand shifts left.',
    },
    {
        id: 'trend-up',
        label: 'Jam becomes trendy',
        curve: 'demand',
        shift: 20,
        note: 'Taste shifts toward jam, so demand shifts right.',
    },
    {
        id: 'trend-down',
        label: 'Trend fades',
        curve: 'demand',
        shift: -20,
        note: 'Taste shifts away from jam, so demand shifts left.',
    },
    {
        id: 'expect-up',
        label: 'Buyers expect price to rise',
        curve: 'demand',
        shift: 20,
        note: 'Buyers stock up now, so demand shifts right.',
    },
    {
        id: 'expect-sale',
        label: 'Buyers expect a sale',
        curve: 'demand',
        shift: -20,
        note: 'Buyers wait for lower prices, so demand shifts left.',
    },
    {
        id: 'bread-up',
        label: 'Bread demand rises',
        curve: 'demand',
        shift: 20,
        note: 'Complement: more bread means more jam, so demand shifts right.',
    },
    {
        id: 'sub-down',
        label: 'Raspberry jam gets cheaper',
        curve: 'demand',
        shift: -20,
        note: 'Substitute: buyers switch away, so demand shifts left.',
    },
    // supply
    {
        id: 'tax',
        label: 'New tax on jam',
        curve: 'supply',
        shift: -20,
        note: 'Higher costs: sellers offer less, so supply shifts left.',
    },
    {
        id: 'subsidy',
        label: 'Subsidy for jam',
        curve: 'supply',
        shift: 20,
        note: 'Lower costs: sellers offer more, so supply shifts right.',
    },
    {
        id: 'sellers-up',
        label: 'More sellers enter',
        curve: 'supply',
        shift: 20,
        note: 'More producers: supply shifts right.',
    },
    {
        id: 'sellers-down',
        label: 'Sellers leave',
        curve: 'supply',
        shift: -20,
        note: 'Fewer producers: supply shifts left.',
    },
    {
        id: 'tech',
        label: 'Better technology',
        curve: 'supply',
        shift: 20,
        note: 'Cheaper production: supply shifts right.',
    },
    {
        id: 'input-up',
        label: 'Strawberry prices rise',
        curve: 'supply',
        shift: -20,
        note: 'Higher input costs: supply shifts left.',
    },
    {
        id: 'input-down',
        label: 'Strawberry prices fall',
        curve: 'supply',
        shift: 20,
        note: 'Lower input costs: supply shifts right.',
    },
    {
        id: 'storm',
        label: 'Hurricane hits the crop',
        curve: 'supply',
        shift: -20,
        note: 'Nature damages supply: supply shifts left.',
    },
];
