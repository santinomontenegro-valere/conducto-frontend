import { Button } from "shared";
import { Html } from "react-konva-utils";
import { getCreateWorkflowButtonId } from "../lib";
import { createBlock } from "features/block-mutation";
import { BlockTypes } from "entities/block";
import type { Transformer } from "konva/lib/shapes/Transformer";
import { getStageIdFromNode } from "entities/stage";
import { unScalePosition, unScaleSize } from "features/scale";
import { unSelectAllNodes } from "features/selection";
import { useState } from "react";

export interface CreateWorkflowButtonProps {
  transformer: Transformer | null;
}

export const WORKFLOW_PADDING = 20;

export const CreateWorkflowButton = (props: CreateWorkflowButtonProps) => {
  const [loading, setLoading] = useState(false);
  const { transformer } = props;

  return (
    <Html
      divProps={{
        id: getCreateWorkflowButtonId(),
        style: {
          display: "none",
        },
      }}
    >
      <Button
        loading={loading}
        onClick={() => {
          if (!transformer) return;
          setLoading(true);
          const stageId = getStageIdFromNode(transformer);
          if (!stageId) return;
          const position = unScalePosition(stageId, {
            x: transformer.x(),
            y: transformer.y(),
          });
          const size = unScaleSize(stageId, {
            width: transformer.width(),
            height: transformer.height(),
          });
          if (!position || !size) return;
          createBlock(stageId, {
            type: BlockTypes.FRAME,
            position: {
              x: position.x - WORKFLOW_PADDING,
              y: position.y - WORKFLOW_PADDING,
            },
            size: {
              width: size.width + WORKFLOW_PADDING * 2,
              height: size.height + WORKFLOW_PADDING * 2,
            },
          });
          unSelectAllNodes(stageId);
          setLoading(false);
        }}
        className="-translate-y-[130%]"
      >
        Create Workflow
      </Button>
    </Html>
  );
};
