import { getBlockNodes } from "entities/block";
import { getTransformer } from "entities/transformer";
import { deSelectBlocks, selectBlock } from "features/block-mutation";
import {
  hideConnectionAnchors,
  setConnectionAnchors,
  showConnectionAnchors,
} from "features/connection/model/connection-anchor";
import {
  hideCreateWorkflowButton,
  showCreateWorkflowButton,
} from "features/workflow";
import { Node } from "konva/lib/Node";
import { closeInfoDrawer } from "widgets/InfoDrawer";

export const getSelectedNode = (stageId: string) => {
  const transformer = getTransformer(stageId);
  if (transformer) {
    const transformerNodes = transformer.nodes();
    if (transformerNodes && transformerNodes.length === 1)
      return transformerNodes[0];
  }
};

export const getSelectedNodes = (stageId: string) => {
  const transformer = getTransformer(stageId);
  if (transformer) return transformer.nodes();
};

export const selectNode = (stageId: string, node: Node) => {
  const transformer = getTransformer(stageId);
  if (transformer) {
    const type = node.getAttr("blockType");
    selectBlock(stageId, {
      id: node.id(),
      type,
    });
    transformer.nodes([node]);
    setConnectionAnchors(stageId);
    showConnectionAnchors(stageId);
  }
};

export const selectNodes = (stageId: string, nodes: Node[]) => {
  const transformer = getTransformer(stageId);
  if (transformer) {
    transformer.nodes(nodes);
    if (nodes.length > 1) {
      hideConnectionAnchors(stageId);
      showCreateWorkflowButton();
    } else {
      setConnectionAnchors(stageId);
      showConnectionAnchors(stageId);
    }
  }
};

export const selectAllNodes = (pageId: string) => {
  const nodes = getBlockNodes(pageId);
  if (!nodes || nodes.length === 0) return;
  selectNodes(pageId, nodes);
  return nodes;
};

export const unSelectAllNodes = (stageId: string) => {
  const transformer = getTransformer(stageId);
  if (transformer) {
    transformer.keepRatio(false);
    transformer.nodes([]);
    hideCreateWorkflowButton();
    closeInfoDrawer();
    deSelectBlocks(stageId, {});
  }
};
