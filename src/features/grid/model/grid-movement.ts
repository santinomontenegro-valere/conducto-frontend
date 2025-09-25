import type { Position } from "shared/model";
import { calculateGridCoordinates, isGrid } from "./grid.helpers";
import { getStageIdFromEvent, type KonvaDragEvent } from "entities/stage";
import type { Group } from "konva/lib/Group";
import { BlockTypes } from "entities/block";
import { moveFrameChildrenWithFrame } from "features/frame";

export const onMoveOnGrid = (e: KonvaDragEvent) => {
  const node = e.target as Group;
  const type = node.getAttr("blockType");
  const stageId = getStageIdFromEvent(e);
  if (!stageId || !isGrid(stageId)) return;
  const position = node.position();
  if (type === BlockTypes.FRAME) {
    moveFrameChildrenWithFrame(node);
  }
  const positionOnGrid = moveOnGrid(position);
  node.position(positionOnGrid);
};

export const moveOnGrid = (position: Position) => {
  return calculateGridCoordinates({
    x: position.x,
    y: position.y,
  });
};
