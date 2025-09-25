import { getColor } from 'shared';
import { FULL_SIZE } from 'features/grid';

export const blockConfig = {
  name: 'block',
  width: FULL_SIZE * 15,
  height: FULL_SIZE * 10,
  fill: getColor('--color-bunker-950'),
  stroke: getColor('--color-bunker-500'),
  strokeWidth: 1,
};
