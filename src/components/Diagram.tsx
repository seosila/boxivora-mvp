import { useId } from 'react';
import { shapes, type Shape } from '../lib/math';

const artwork = {
  pallet: 'M40 95l67-45 114 28-68 47z M40 95v13l112 28 69-46V78 M73 104v12m44-1v12m64-21v12 M66 77l115 29 M85 64l115 29 M81 105l68-45 M117 116l70-47',
  slab: 'M40 77h128v29H40z M40 77l42-34h136v28l-50 35 M168 77l50-34',
  column: 'M62 43a65 18 0 1 0 130 0a65 18 0 1 0-130 0 M62 43v79a65 18 0 0 0 130 0V43 M62 43h130',
  aquarium: 'M49 32v90h162V32 M49 53h162 M49 103h162 M70 103l11-12 10 12 M138 103l13-18 17 18',
  tank: 'M73 40h112c15 0 25 17 25 38s-10 38-25 38H73 M73 40c15 0 25 17 25 38s-10 38-25 38S48 99 48 78s10-38 25-38 M48 78h50',
  pool: 'M53 39h154v78H53z M53 78h154 M130 39v78 M43 126h174',
  area: 'M49 32H199V117H49Z M49 127v10m150-10v10M49 132h150 M209 32h10m-10 85h10m-5-85v85',
  prism: 'M47 54h124v75H47z M47 54l42-31h124v75l-42 31 M171 54l42-31 M89 23v75h124 M47 129l42-31',
  cube: 'M65 55h95v78H65z M65 55l36-31h95v78l-36 31 M160 55l36-31 M101 24v78h95 M65 133l36-31',
  cylinder: 'M62 43a65 18 0 1 0 130 0a65 18 0 1 0-130 0 M62 43v79a65 18 0 0 0 130 0V43 M127 43h65',
  sphere: 'M72 85a55 55 0 1 0 110 0a55 55 0 1 0-110 0 M72 85a55 17 0 1 0 110 0a55 17 0 1 0-110 0 M127 85h55',
  cone: 'M67 118a60 16 0 1 0 120 0a60 16 0 1 0-120 0 M67 118l60-95 60 95 M127 23v95h60',
  pyramid: 'M55 108l110 24 48-38-110-24z M55 108l73-86 85 72 M165 132l-37-110-25 48 M128 22v79',
};
const descriptions = {
  pallet: 'Rectangular pallet deck with a footprint and supporting runners.',
  slab: 'Rectangular concrete pour with length and width at the top and vertical thickness along the edge.',
  column: 'Cylinder with the diameter measured all the way across the circular top and the height measured between the bases.',
  aquarium: 'Side view of a fish tank showing the waterline, substrate bed, and submerged decor.',
  tank: 'A horizontal cylinder with a liquid level marked across its circular end.',
  pool: 'Top view of a rectangular pool with the length and width measured at the waterline.',
  area: 'Rectangle with length and width marked along adjacent edges.',
  prism: 'Box with length, width, and height along three edges.',
  cube: 'Box with three equal edge lengths.',
  cylinder: 'Cylinder with radius measured from the center of the circular top and height between the bases.',
  sphere: 'Sphere with radius measured from its center to its surface.',
  cone: 'Cone with radius measured along the circular base and perpendicular height from the base to the tip.',
  pyramid: 'Pyramid with rectangular base and perpendicular height from the base to the tip.',
};

export default function Diagram({ shape, diameter = false, localized }: { diameter?: boolean; localized?: { title: string; description: string }; shape: Shape | 'area' | 'pool' | 'tank' | 'aquarium' | 'slab' | 'column' | 'pallet' }) {
  const id = useId();
  const diameterLines = { cylinder: 'M62 43h65', sphere: 'M72 85h55', cone: 'M67 118h60' };
  const diameterLine = diameter && (shape === 'cylinder' || shape === 'sphere' || shape === 'cone') ? diameterLines[shape] : '';
  return <svg viewBox="0 0 260 155" role="img" aria-labelledby={id + '-title'} aria-describedby={id + '-desc'} className="diagram">
    <title id={id + '-title'}>{localized?.title ?? (shape === 'area' ? 'Rectangular room plan' : shape === 'pool' ? 'Pool waterline plan' : shape === 'tank' ? 'Horizontal tank diagram' : shape === 'aquarium' ? 'Aquarium water and substrate diagram' : shape === 'slab' ? 'Rectangular concrete pour' : shape === 'column' ? 'Round concrete pour' : shape === 'pallet' ? 'Pallet deck diagram' : shapes[shape].name)}</title>
    <desc id={id + '-desc'}>{localized?.description ?? (diameterLine ? 'The diameter line runs across the circle through its center.' : descriptions[shape]) + ' Dimensions are illustrative.'}</desc>
    <path d={artwork[shape] + (diameterLine ? ' ' + diameterLine : '')} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none" />
  </svg>;
}
