import { blockConfig, getBlockNodes } from 'entities/block';
import { getLayer } from 'entities/layer';
import { Node } from 'konva/lib/Node';
import {
  getStageIdFromNode,
  type KonvaEvent,
  type KonvaMouseTouchEvent,
} from 'entities/stage';
import { Group } from 'konva/lib/Group';
import { Rect } from 'konva/lib/shapes/Rect';
import { haveRectsIntersection } from 'shared';

export const findNode = (stageId: string, id: string) => {
  const layer = getLayer(stageId);
  if (!layer) {
    return null;
  }

  const node = layer.findOne(`#${id}`);
  return node;
};

export const getNodeFromEvent = (
  id: string,
  e: KonvaMouseTouchEvent | KonvaEvent
) => {
  const stage = e.target.getStage();
  if (!stage) return null;
  return stage.findOne(`#${id}`) || null;
};

export const getAllNodes = (id: string) => {
  const layer = getLayer(id);
  if (!layer) return null;
  return layer?.find(`.${blockConfig.name}`);
};

export const getRectFromGroup = (node: Group) => {
  return node.findOne('Rect') as Rect;
};

export const getNodesIntersectingWithNode = (node: Group): Node[] | null => {
  const groupRect = getRectFromGroup(node);
  const stageId = getStageIdFromNode(node);
  if (!stageId) return null;
  const allNodes = getBlockNodes(stageId);
  if (allNodes && groupRect) {
    const box = groupRect.getClientRect();
    return allNodes.filter((nnode: Node) => {
      if (nnode === node) return false;
      return haveRectsIntersection(box, nnode.getClientRect());
    });
  } else return null;
};
