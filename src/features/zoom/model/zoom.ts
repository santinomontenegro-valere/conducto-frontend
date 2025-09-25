import { Node } from "konva/lib/Node";
import { selectAllNodes, unSelectAllNodes } from "features/selection";
import type {
  INodeZoomConfig,
  IUpdateStageConfig,
  IZoomToFitConfig,
} from "./zoom.types";
import { getTransformer } from "entities/transformer";
import { ZOOM_DURATION } from "../lib";
import {
  getIdFromStage,
  getStage,
  getStageFromNode,
  getStageSize,
} from "entities/stage";
import { unScalePosition, unScaleSize } from "features/scale";
import { hideConnectionAnchors } from "features/connection/model/connection-anchor";
import Konva from "konva";

export const getNodeZoomScale = (
  pageId: string,
  node: Node,
  padding?: number
) => {
  const screenSize = getStageSize(pageId);
  const nodeRect = node.getClientRect();
  const unScaledSize = unScaleSize(pageId, nodeRect);
  if (!screenSize || !unScaledSize) return 1;

  // Calculate padding on both sides
  const paddingValue = padding ?? 0;
  const paddedWidth = unScaledSize.width + paddingValue * 2;
  const paddedHeight = unScaledSize.height + paddingValue * 2;

  // Calculate scale that would fit the padded node
  const scaleX = screenSize.width / paddedWidth;
  const scaleY = screenSize.height / paddedHeight;

  // Return the smaller scale to ensure node fits with padding
  return Math.min(scaleX, scaleY);
};

export const getCenteringOffset = (
  pageId: string,
  node: Node,
  padding?: number
) => {
  const screenSize = getStageSize(pageId);
  const unScaledSize = unScaleSize(pageId, node.getClientRect());
  const scale = getNodeZoomScale(pageId, node, padding);
  if (!screenSize || !unScaledSize || !scale) return;

  const paddingValue = padding ?? 0;
  const effectiveWidth = unScaledSize.width + paddingValue * 2;
  const effectiveHeight = unScaledSize.height + paddingValue * 2;

  let offsetX = 0;
  let offsetY = 0;
  // If the frame is smaller in width than the screen, we want to center it horizontally
  if (effectiveWidth * scale < screenSize.width) {
    offsetX = screenSize.width - effectiveWidth * scale;
  }
  // If the frame is smaller in height than the screen, we want to center it vertically
  if (effectiveHeight * scale < screenSize.height) {
    offsetY = screenSize.height - effectiveHeight * scale;
  }

  return {
    x: offsetX,
    y: offsetY,
  };
};

export const getNodeFullScreenZoom = (config: INodeZoomConfig) => {
  const stage = getStageFromNode(config.node);
  if (!stage) return;

  const id = getIdFromStage(stage);
  if (!id) return;

  const nodeRect = config.node.getClientRect();
  const screenSize = getStageSize(id);
  if (!screenSize) return;

  // Calculate the scale needed to fit the node with padding
  const scale = getNodeZoomScale(id, config.node, config.padding);

  // Get unscaled node position and dimensions
  const unScaledPosition = unScalePosition(id, {
    x: nodeRect.x,
    y: nodeRect.y,
  });
  const unScaledSize = unScaleSize(id, nodeRect);
  if (!unScaledPosition || !unScaledSize) return;

  // Calculate center of the node
  const nodeCenter = {
    x: unScaledPosition.x + unScaledSize.width / 2,
    y: unScaledPosition.y + unScaledSize.height / 2,
  };

  // Calculate position to center the node in the screen
  const position = {
    x: screenSize.width / 2 - nodeCenter.x * scale,
    y: screenSize.height / 2 - nodeCenter.y * scale,
  };

  return {
    position,
    scale,
  };
};

export const getZoomCoords = (pageId: string, node: Node, padding?: number) => {
  const scale = getNodeZoomScale(pageId, node, padding);
  const frameRect = node.getClientRect();
  const unScaledPosition = unScalePosition(pageId, {
    x: frameRect.x,
    y: frameRect.y,
  });
  if (!unScaledPosition) return;

  // Apply padding to both coordinates, ensuring it's properly accounted for
  const paddingValue = padding ?? 0;
  return {
    x: -(unScaledPosition.x - paddingValue) * scale,
    y: -(unScaledPosition.y - paddingValue) * scale,
  };
};

export const zoomToFit = (args: IZoomToFitConfig) => {
  const { pageId, ...rest } = args;
  const nodes = selectAllNodes(pageId);
  if (!nodes || nodes.length === 0) return;
  const transformer = getTransformer(pageId);
  if (!transformer) return;
  focusNode({ node: transformer, ...rest });
  transformer.opacity(0);
  setTimeout(() => {
    unSelectAllNodes(pageId);
    transformer.opacity(1);
  }, ZOOM_DURATION);
};

export const focusNode = (config: INodeZoomConfig) => {
  const { node, ...rest } = config;
  const params = getNodeFullScreenZoom(config);
  if (!params) return;
  const stage = getStageFromNode(node);
  if (!stage) return;
  const { position, scale } = params;
  if (stage) {
    updateStageZoom({
      id: getIdFromStage(stage) || "",
      position,
      scale: { x: scale, y: scale },
      ...rest,
    });
  }
};

export const updateStageZoom = (config: IUpdateStageConfig) => {
  const stage = getStage(config.id);
  if (stage) {
    hideConnectionAnchors(config.id);
    if (config.scale && config.position) {
      stage.to({
        x: config.position.x,
        y: config.position.y,
        scaleX: config.scale.x,
        scaleY: config.scale.y,
        duration: config.shouldAnimate ? ZOOM_DURATION : 0,
        easing: Konva.Easings.StrongEaseOut,
      });
    }
  }
};
