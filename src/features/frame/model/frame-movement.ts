import { findNode } from "entities/node";
import { getStageIdFromNode } from "entities/stage";
import { moveOnGrid } from "features/grid/model/grid-movement";
import type { Group } from "konva/lib/Group";

export const moveFrameChildrenWithFrame = (node: Group) => {
  const diffs = node.getAttr("children-position-diffs");
  const stageId = getStageIdFromNode(node);
  if (!stageId) return;
  const position = node.position();
  if (diffs) {
    diffs.forEach((diff: { id: string; x: number; y: number }) => {
      const child = findNode(stageId, diff.id);
      if (child) {
        child.position(
          moveOnGrid({
            x: position.x + diff.x,
            y: position.y + diff.y,
          })
        );
      }
    });
  }
};
