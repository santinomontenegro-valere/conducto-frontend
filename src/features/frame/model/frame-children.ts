import { useStorage } from "@liveblocks/react/suspense";
import { getNodeFromBlock, type IBlock } from "entities/block";
import { findNode, getNodesIntersectingWithNode } from "entities/node";
import { getStageIdFromNode } from "entities/stage";
import { BlockEvents, mutationEvent } from "features/block-mutation";
import { updateConnection } from "features/connection";
import type { Group } from "konva/lib/Group";

export interface FrameChildrenDiff {
  id: string;
  x: number;
  y: number;
}

export const setFrameChildrenDiffs = (node: Group) => {
  const intersectingNodes = getNodesIntersectingWithNode(node);
  const positionDiffs = intersectingNodes?.map((n) => {
    const diffX = n.x() - node.x();
    const diffY = n.y() - node.y();
    return { id: n.id(), x: diffX, y: diffY };
  });
  node.setAttr("children-position-diffs", positionDiffs);
};

export const saveFrameChildrenPositions = (node: Group) => {
  const stageId = getStageIdFromNode(node);
  if (!stageId) return;
  const diffs = node.getAttr("children-position-diffs");
  if (diffs) {
    diffs.forEach((diff: FrameChildrenDiff) => {
      const child = findNode(stageId, diff.id);
      if (child) {
        mutationEvent(stageId, BlockEvents.UPDATE, {
          id: diff.id,
          position: child.position(),
        });
      }
    });
  }
};

export const getFrameChildrenFromBlock = (stageId: string, block: IBlock) => {
  const node = getNodeFromBlock(stageId, block.id);
  if (!node) return null;
  const diffs = node.getAttr("children-position-diffs");
  if (!diffs) return null;
  return (diffs as FrameChildrenDiff[]).map((diff) => diff.id);
};

export const updateFrameChildrenConnections = (node: Group) => {
  const stageId = getStageIdFromNode(node);
  if (!stageId) return;
  const diffs = node.getAttr("children-position-diffs");
  if (diffs) {
    diffs.forEach((diff: FrameChildrenDiff) => {
      const node = findNode(stageId, diff.id);
      if (node) {
        updateConnection(node as Group);
      }
    });
  }
};

export const useFrameChildren = () => {
  const blocks = useStorage((storage) => storage.blocks);
  if (!blocks) return null;

  const getFrameChildBlocks = (stageId: string, block: IBlock) => {
    const children = getFrameChildrenFromBlock(stageId, block);
    if (!children) return null;
    return (blocks as IBlock[]).filter((b) => children.includes(b.id));
  };

  return {
    getFrameChildBlocks,
  };
};
