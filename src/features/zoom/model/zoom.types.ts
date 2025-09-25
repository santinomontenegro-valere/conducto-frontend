import { Node } from "konva/lib/Node";
import type { Position, Scale } from "shared/model";

export interface IZoomConfig {
  shouldAnimate?: boolean;
  animationLength?: number;
  padding?: number;
}

export interface INodeZoomConfig extends IZoomConfig {
  node: Node;
}

export interface IZoomToFitConfig extends IZoomConfig {
  pageId: string;
}

export interface IUpdateStageConfig extends IZoomConfig {
  id: string;
  position: Position;
  scale: Scale;
}
