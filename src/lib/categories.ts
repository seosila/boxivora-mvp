import { calculators } from './content';

export const calculatorCategories = [
  {
    id: 'area', title: 'Area & Dimensions',
    tools: calculators.filter(tool => tool.mode === 'area'),
    related: [{ title: 'Find a box size from product dimensions', href: '/box-size-calculator/' }],
  },
  {
    id: 'volume', title: 'Volume & Capacity',
    tools: calculators.filter(tool => tool.mode === 'volume' || tool.mode === 'geometry'),
    related: [],
  },
  {
    id: 'home-garden', title: 'Home & Garden',
    tools: calculators.filter(tool => tool.mode === 'concrete' || tool.mode === 'materials'),
    related: [{ title: 'Measure room area before planning materials', href: '/square-footage-calculator/' }],
  },
  {
    id: 'pools-tanks', title: 'Pools & Tanks',
    tools: calculators.filter(tool => tool.mode === 'pool' || tool.mode === 'tank' || tool.mode === 'aquarium'),
    related: [],
  },
  {
    id: 'shipping', title: 'Shipping & Packaging',
    tools: calculators.filter(tool => tool.mode === 'shipping'),
    related: [],
  },
  {
    id: 'unit-converters', title: 'Unit Converters',
    tools: calculators.filter(tool => tool.mode === 'cubic'),
    related: [
      { title: 'Convert a box volume between cubic units and liters', href: '/box-volume-calculator/' },
      { title: 'Convert carton dimensions to cubic meters', href: '/cbm-calculator/' },
      { title: 'Choose a cubic result unit for a solid', href: '/volume-calculator/' },
    ],
  },
  { id: 'wood', title: 'Wood & Timber', tools: calculators.filter(tool => tool.mode === 'wood'), related: [] },
] as const;
