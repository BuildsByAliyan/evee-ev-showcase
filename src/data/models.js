// Evee line-up — specs & prices as listed on evee.pk (confirm with Evee before publishing).
// image / thumb: public/images/models/<id>.webp  (apni nayi image isi naam se replace kar do)
const W = (motor, battery, controller, frame, charger) => [['Motor', motor], ['Battery', battery], ['Controller', controller], ['Frame', frame], ['Charger', charger]];

export const MODELS = [
  {
    id: 's1-air', name: 'Evee S1 Air', tagline: 'Flagship power with a 2200 W motor.',
    speed: '65–70 km/h', range: '90–110 km', motor: '2200 W', charging: '5 hours',
    battery: '76.8V 35Ah Phylion Lithium or 72V 38Ah Graphene',
    prices: [{ label: 'Graphene', value: 279000 }, { label: 'Lithium', value: 325000 }],
    features: ['LED headlight', 'Front disc brake', '2200 W electric motor', 'LED backlight with indicators', 'Digital instrument cluster', 'Graphene battery option', '3 modes: Eco, Normal, Sports'],
    warranty: W('24 months', '20 months', '20 months', '36 months', '3 months')
  },
  {
    id: 's1', name: 'Evee S1', tagline: 'The everyday all-rounder — affordable and powerful.',
    speed: '50–55 km/h', range: '70–90 km', motor: '1200 W (Graphene) · 1500 W (Lithium / Sodium-ion)', charging: '7 hours',
    battery: '76.8V 32Ah Phylion Lithium or 72V 36Ah Graphene',
    prices: [{ label: 'Graphene', value: 209000 }, { label: 'Sodium-ion', value: 255000 }, { label: 'Lithium', value: 275000 }],
    features: ['LED headlight & daytime running lamp', 'Front disc brake', 'LED backlight with indicators', 'Digital instrument cluster', 'Reverse gear', '3 modes: Eco, Normal, Sports'],
    warranty: W('24 months', '20 months', '20 months', '36 months', '3 months')
  },
  {
    id: 's1-3w', name: 'Evee S1 3W', tagline: 'Three wheels. Rock-solid stability.',
    speed: '35–40 km/h', range: '50–70 km', motor: '1200 W', charging: '7–8 hours',
    battery: '60V 36Ah Chilwee Graphene',
    prices: [{ label: 'Graphene', value: 245000 }],
    features: ['Three-wheel stability', '300 charging cycles', 'Chilwee graphene battery'],
    warranty: W('12 months', '20 months or 15,000 km', '6 months', '24 months', '3 months')
  },
  {
    id: 'gen-z', name: 'Evee GEN-Z', tagline: 'Trendy, tech-savvy and built for young riders.',
    speed: '45–50 km/h', range: '70–90 km', motor: '1000 W', charging: '7 hours',
    battery: '76.8V 27Ah Phylion Lithium or 72V 32Ah Graphene',
    prices: [{ label: 'Graphene', value: 179900 }, { label: 'Lithium', value: 235000 }],
    features: ['Disc brake', 'Digital meter', 'Storage space', 'Fingertip controls', '1000 W electric motor', 'LED backlight with indicators', 'LED headlight', '3 modes: Eco, Normal, Sports'],
    warranty: W('24 months', '20 months', '20 months', '36 months', '3 months')
  },
  {
    id: 'gen-z-pro', name: 'Evee GEN-Z Pro', tagline: 'Long-life LFP battery, single or double.',
    speed: '45–50 km/h', range: '60–80 km', motor: '1000 W', charging: '7 hours',
    battery: '76.8V 30Ah Phylion Lithium (LFP)',
    prices: [{ label: 'Single battery (LFP)', value: 249000 }, { label: 'Double battery (LFP)', value: 375000 }],
    features: ['LED headlight', 'Front disc brake', '1000 W electric motor', 'LED backlight', 'Fingertip controls', 'Digital meter', '3-year battery warranty'],
    warranty: W('24 months', '36 months', '36 months', '36 months', '3 months')
  },
  {
    id: 'sqube', name: 'Evee SQUBE', tagline: 'Boxy attitude with a 2000 W punch.',
    speed: '65 km/h', range: '80–90 km', motor: '2000 W', charging: '7–8 hours',
    battery: '72V 38Ah Chilwee Graphene',
    prices: [{ label: 'Graphene', value: 245000 }, { label: 'Lithium', value: 299900 }],
    features: ['2000 W motor', '300 charging cycles', 'Chilwee graphene battery'],
    warranty: W('12 months', '20 months or 15,000 km', '6 months', '24 months', '3 months')
  },
  {
    id: 'lx', name: 'Evee LX', tagline: 'Retro-modern style for relaxed city rides.',
    speed: '40–45 km/h', range: '70–90 km', motor: '1000 W', charging: '7–8 hours',
    battery: '60V 32Ah Chilwee Graphene',
    prices: [{ label: 'Graphene', value: 165000 }, { label: 'Lithium', value: 195000 }],
    features: ['1000 W motor', '300 charging cycles', 'Chilwee graphene battery'],
    warranty: W('12 months', '20 months or 15,000 km', '6 months', '24 months', '3 months')
  },
  {
    id: 'mito-plus', name: 'Evee Mito+', tagline: 'Compact, light and the lowest price in the range.',
    speed: '40 km/h', range: '70–90 km', motor: '600 W', charging: '7–8 hours',
    battery: '60V 32Ah Graphene',
    prices: [{ label: 'Graphene', value: 139000 }],
    features: ['Digital meter', 'Disc brake', '300 charging cycles'],
    warranty: W('12 months', '6 months', '6 months', '24 months', '3 months')
  }
].map((m) => ({
  ...m,
  image: `images/models/${m.id}.webp`,
  thumb: `images/models/${m.id}-thumb.webp`,
  details: [1, 2, 3].map((k) => `images/models/${m.id}-d${k}.webp`),   // detail shots cut from the real photo
  gallery: [],                                                         // add extra angle photos here
  from: Math.min(...m.prices.map((p) => p.value))
}));

export const LOWEST_PRICE = Math.min(...MODELS.map((m) => m.from));
export const MODEL_IDS = MODELS.map((m) => m.id);
