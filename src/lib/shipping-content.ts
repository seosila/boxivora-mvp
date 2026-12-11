export const shippingCalculators = [
  {
    mode: 'shipping', kind: 'cbm', slug: 'cbm-calculator', title: 'CBM Calculator', shape: 'prism',
    description: 'Calculate cubic meters (CBM) for shipping cartons. Enter outside box dimensions and a carton count to see the volume per carton and the total shipment volume.',
    example: 'A carton measuring 60 × 40 × 50 cm is 0.12 CBM. Ten identical cartons take up 1.2 CBM based on their individual outside dimensions.',
    guidance: 'Measure the outside length, width, and height of a sealed carton. If cartons have different dimensions, calculate each group separately and add the totals.',
    formulaTitle: 'How to calculate CBM for shipping',
    formulaNote: 'Multiply length × width × height in meters, then multiply by the number of cartons. With measurements in centimeters, multiply the three lengths and divide by 1,000,000 to get CBM per carton. For palletized freight, measure the full loaded pallet footprint and height if your carrier prices that space.',
  },
  {
    mode: 'shipping', kind: 'dimensional', slug: 'dimensional-weight-calculator', title: 'Dimensional Weight Calculator', shape: 'prism',
    description: 'Estimate dimensional weight and billable weight for one package using a carrier divisor. Use inches and pounds or centimeters and kilograms.',
    example: 'A 20 × 15 × 10 in package with a divisor of 139 has a dimensional weight of about 21.58 lb. If its actual weight is 12 lb, the estimated billable weight rounds up to 22 lb.',
    guidance: 'Measure the package’s outside dimensions and weigh the sealed package. Enter the divisor for your service and choose the dimension rounding that matches the carrier’s instructions.',
    formulaTitle: 'How to calculate dimensional weight',
    formulaNote: 'Multiply the outside dimensions and divide by the dimensional weight divisor. The estimated billable weight compares that result with actual weight when supplied and rounds up to a whole pound or kilogram. With no actual weight, the second result shows rounded dimensional weight. Service rules and carrier charges can differ.',
  },
  {
    mode: 'shipping', kind: 'box-volume', slug: 'box-volume-calculator', title: 'Box Volume Calculator', shape: 'prism',
    description: 'Calculate the volume of a box in cubic inches, feet, yards, meters, and liters from its length, width, and height.',
    example: 'A box measuring 24 × 12 × 18 in on the outside occupies 5,184 cubic inches, or 3 cubic feet. If the same box measures 23 × 11 × 17 in inside, its usable capacity is 4,301 cubic inches, or about 2.49 cubic feet.',
    guidance: 'Use inside measurements for capacity and outside measurements to estimate the space occupied by one box.',
    formulaTitle: 'How to find the volume of a box',
    formulaNote: 'Multiply length × width × height, with the three lengths expressed in the same unit. A cubic foot equals 1,728 cubic inches. A cubic meter equals 1,000 liters.',
  },
  {
    mode: 'shipping', kind: 'pallet', slug: 'pallet-calculator', title: 'Pallet Calculator', shape: 'pallet',
    description: 'Estimate how many boxes fit on a pallet. Calculate cases per layer, layers, and boxes per pallet, with optional weight and order limits.',
    example: 'A 48 × 40 in pallet with 12 × 10 × 10 in cartons fits 16 cartons per layer. With a 5 in pallet and a maximum loaded height of 55 in, five layers fit for a total of 80 cartons before weight limits.',
    guidance: 'Measure the usable deck, the outside carton dimensions and the empty pallet height. The maximum loaded height includes the pallet. If using a weight limit, enter the available payload after subtracting the pallet’s empty weight.',
    formulaTitle: 'How many boxes fit on a pallet?',
    formulaNote: 'The calculator tries both upright carton rotations in a uniform grid without overhang. It uses whole cartons per layer and whole layers within the height allowance. An optional weight limit can leave a partly filled top layer. Mixed layouts, box strength, and load stability require separate review.',
  },
  {
    mode: 'shipping', kind: 'box-size', slug: 'box-size-calculator', title: 'Box Size Calculator', shape: 'prism',
    description: 'Find the minimum inside box size for a product and protective padding. Estimate outside box dimensions from the wall thickness.',
    example: 'A 10 × 6 × 4 in product with 1 in of padding per side needs at least 12 × 8 × 6 in inside. With a 0.125 in wall, the estimated outside size is 12.25 × 8.25 × 6.25 in.',
    guidance: 'Measure the product at its widest points in the orientation you plan to ship it. Enter padding per side and wall thickness in the same unit as the product dimensions.',
    formulaTitle: 'What size box do I need?',
    formulaNote: 'Add twice the padding allowance to each product dimension to get the minimum inside dimensions. Add twice the wall thickness to each inside dimension to estimate the outside dimensions. Compare the minimums with the seller’s published inside box dimensions.',
  },
  {
    mode: 'shipping', kind: 'packing', slug: 'box-packing-calculator', title: 'Box Packing Calculator', shape: 'prism',
    description: 'Estimate how many identical products fit in a box. Compare orientations in a uniform grid and apply an optional product weight limit.',
    example: 'A 12 × 10 × 8 in carton fits 36 items measuring 4 × 3 × 2 in when each item stays upright. A 15 lb payload limit and 0.5 lb per item reduce the estimate to 30.',
    guidance: 'Measure usable inside carton dimensions and the outside dimensions of each packed item. Include any individual wrapping in the item dimensions and subtract carton padding from the usable box space.',
    formulaTitle: 'How many products fit in a box?',
    formulaNote: 'For each allowed orientation, the calculator divides each box dimension by the corresponding item dimension and rounds down. It multiplies the three whole counts and picks the largest uniform grid. An optional payload limit can reduce the loaded count. Mixed orientations and irregular items are outside this model.',
  },
] as const;

export type ShippingKind = (typeof shippingCalculators)[number]['kind'];
