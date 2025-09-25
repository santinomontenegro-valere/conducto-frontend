import { SpaceType } from "entities/space";
import {
  MousePointer2,
  BadgePlus,
  Hand,
  Pencil,
  RectangleHorizontal,
  PenTool,
  Type,
  Frame,
} from "lucide-react";

export enum Tools {
  POINTER = "pointer",
  HAND = "hand",
  ADD = "add",
  PENCIL = "pencil",
  RECTANGLE = "rectangle",
  LINE = "line",
  TEXT = "text",
  FRAME = "frame",
}

export interface ToolConfig {
  icon: React.ReactNode;
  enabled: SpaceType[];
  show: SpaceType[];
}

export const toolsConfig: { [key in Tools]: ToolConfig } = {
  [Tools.POINTER]: {
    icon: <MousePointer2 />,
    enabled: [SpaceType.WORKFLOW],
    show: [SpaceType.WORKFLOW],
  },
  [Tools.HAND]: {
    icon: <Hand />,
    show: [SpaceType.WORKFLOW],
    enabled: [SpaceType.WORKFLOW],
  },
  [Tools.ADD]: {
    icon: <BadgePlus />,
    enabled: [],
    show: [],
  },
  [Tools.PENCIL]: {
    icon: <Pencil />,
    enabled: [],
    show: [],
  },
  [Tools.RECTANGLE]: {
    icon: <RectangleHorizontal />,
    enabled: [SpaceType.WORKFLOW],
    show: [SpaceType.WORKFLOW],
  },
  [Tools.LINE]: {
    icon: <PenTool />,
    enabled: [],
    show: [],
  },
  [Tools.TEXT]: {
    icon: <Type />,
    enabled: [],
    show: [],
  },
  [Tools.FRAME]: {
    icon: <Frame />,
    enabled: [SpaceType.WORKFLOW],
    show: [SpaceType.WORKFLOW],
  },
};
