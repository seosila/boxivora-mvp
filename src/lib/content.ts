import { materialEnglish } from './material-content';
import { woodEnglish } from './wood-content';
import { geometryCalculators } from './geometry-content';
import { shippingCalculators } from './shipping-content';

export const calculators = [
  {
    mode: 'area', slug: 'square-footage-calculator', title: 'Square Footage Calculator', short: 'Square footage', shape: 'area',
    description: 'Calculate square footage for multiple rooms using feet and inches. Add a material allowance and estimate whole packs and cost.',
    example: 'A 12 ft 6 in × 10 ft room is 125 sq ft. With a 10% allowance, plan for 137.5 sq ft. At 23 sq ft per pack, buy 6 packs.',
    guidance: 'Split an L-shaped room into nonoverlapping rectangles and add each as a room. Enter the coverage printed on your product’s packaging and select an allowance based on the layout and the manufacturer’s guidance.',
  },
  {
    mode: 'volume', slug: 'volume-calculator', title: 'Volume Calculator', short: 'Volume', shape: 'cylinder',
    description: 'Find the volume of six common shapes and convert the result between US customary and metric cubic units.',
    example: 'A cylinder with a radius of 2 ft and a height of 3 ft holds 12π cubic feet, or about 37.6991 ft³.',
    guidance: 'Enter the inside dimensions when calculating capacity. For a circle, divide the diameter by two to get the radius. Use perpendicular height for cones and pyramids.',
  },
  {
    mode: 'cubic', slug: 'cubic-feet-calculator', title: 'Cubic Feet Calculator', short: 'Cubic feet', shape: 'prism',
    description: 'Calculate cubic feet for multiple boxes or objects, mix inches, feet, yards, centimeters, and meters, and multiply by quantity.',
    example: 'A box measuring 24 in × 1 ft × 30.48 cm is 2 cubic feet. Three identical boxes occupy 6 cubic feet in total.',
    guidance: 'Use outside dimensions for packing or shipping estimates. Each result assumes a rectangular box. For irregular objects, using the widest points gives the volume of a bounding box.',
  },
  {
    mode: 'pool', slug: 'pool-volume-calculator', title: 'Pool Volume Calculator', short: 'Pool volume', shape: 'pool',
    description: 'Calculate how many US gallons of water your rectangular, round, or oval pool holds. Use water depth or shallow and deep ends, with results in gallons and liters.',
    example: 'A 24 × 12 ft rectangular pool that slopes evenly from 3 ft to 5 ft has an average water depth of 4 ft. It holds 1,152 cubic feet, or about 8,618 US gallons.',
    guidance: 'Use the inside dimensions at the waterline. For a round pool, measure straight across the center to get the diameter.',
  },
  {
    mode: 'tank', slug: 'tank-volume-calculator', title: 'Tank Volume Calculator', short: 'Tank volume', shape: 'tank',
    description: 'Find tank capacity and liquid volume in US gallons, liters, and cubic feet for horizontal cylinders, vertical cylinders, and rectangular tanks.',
    example: 'A flat-ended horizontal tank with a 4 ft inside diameter and an 8 ft inside length holds about 752 US gallons when full. At 2 ft of liquid depth, it holds about 376 US gallons.',
    guidance: 'Measure the tank’s inside dimensions. For a horizontal cylinder, use the straight length between its flat ends and measure the liquid depth vertically from the lowest point of the tank.',
  },
  {
    mode: 'aquarium', slug: 'aquarium-volume-calculator', title: 'Aquarium Volume Calculator', short: 'Aquarium volume', shape: 'aquarium',
    description: 'Calculate fish tank capacity in US gallons and liters. Estimate aquarium water volume after accounting for the waterline, substrate, and submerged decor.',
    example: 'For a rectangular fish tank measuring 20 × 10 × 12 inches inside, compare three results. Full capacity to the rim is 10.39 US gallons (20 × 10 × 12 ÷ 231). At 11 inches of water depth measured from the bottom, the volume to the waterline is 9.52 US gallons. Subtract a 1-inch substrate layer treated as solid for an estimated 8.66 US gallons of water before accounting for decor.',
    guidance: 'Measure between the inside faces of the glass. For a cylindrical aquarium, measure across the inside at the widest point to get the diameter.',
  },
  {
    mode: 'concrete', slug: 'concrete-volume-calculator', title: 'Concrete Volume Calculator', short: 'Concrete volume', shape: 'slab',
    description: 'Calculate how much concrete you need in cubic yards for slabs, footings, and round columns. Add an allowance and estimate whole bags using the mix yield.',
    example: 'A 10 × 10 ft slab, 4 in thick, needs about 1.235 cubic yards before allowance. With 10% extra, the estimate is about 1.358 cubic yards, or 62 whole bags at a yield of 0.60 cubic feet each.',
    guidance: 'Measure the space the concrete will fill. For a round column or post hole, measure across the center for the inside diameter, then measure the height or depth.',
  },
  ...geometryCalculators,
  ...shippingCalculators,
  ...woodEnglish,
  ...materialEnglish,
] as const;
