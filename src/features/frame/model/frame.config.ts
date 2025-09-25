import { getColor } from "shared";
import { FULL_SIZE } from "features/grid";

export const frameConfig = {
  width: FULL_SIZE * 5,
  height: FULL_SIZE * 5,
  fill: "transparent",
  stroke: getColor("--color-gray-400"),
  strokeWidth: 1,
  dash: [4, 2],
  cornerRadius: 6,
};
