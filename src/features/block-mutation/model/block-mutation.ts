import { setTool, Tools } from "widgets";
import {
  BlockEventListener,
  BlockEvents,
  mutationEvent,
  removeBlockEventListener,
  type Params,
} from "./block-events";
import { useMutation } from "@liveblocks/react/suspense";
import { v4 as uuidv4 } from "uuid";
import { LiveList, LiveObject } from "@liveblocks/client";
import { blockConfig, BlockTypes, type IBlock } from "entities/block";
import { unSelectAllNodes } from "features/selection";
import { useEffect } from "react";
import { AgentStatus, blankAgent } from "entities/agent";
import { deleteAgent } from "features/agent-mutation";
import { deleteWorkflow } from "features/workflow";
import { toast } from "shared/ui";
import { useFrameChildren } from "features/frame";

export const createBlock = (stageId: string, data: Params) => {
  mutationEvent(stageId, BlockEvents.CREATE, data);
  setTool(Tools.POINTER);
};

export const updateBlock = (stageId: string, data: Params) => {
  mutationEvent(stageId, BlockEvents.UPDATE, data);
};

export const deleteBlock = (stageId: string, data: Params) => {
  mutationEvent(stageId, BlockEvents.DELETE, data);
};

export const selectBlock = (stageId: string, data: Params) => {
  mutationEvent(stageId, BlockEvents.SELECT, data);
};

export const deSelectBlocks = (stageId: string, data: Params) => {
  mutationEvent(stageId, BlockEvents.DESELECT, data);
};

export const useBlockMutation = (id: string) => {
  const _frameChildren = useFrameChildren();

  const createBlock = useMutation(({ storage }, params: Params) => {
    const id = uuidv4();
    const newBlock = new LiveObject<IBlock>({
      ...params,
      position: params.position || { x: 0, y: 0 },
      size: params.size || {
        width: params.type === BlockTypes.TEXT ? 0 : blockConfig.width,
        height: params.type === BlockTypes.TEXT ? 0 : blockConfig.height,
      },
      points: params.points || [],
      id,
      type: params.type || BlockTypes.RECTANGLE,
      agent: blankAgent,
    });
    const blocks = storage.get("blocks") as LiveList<LiveObject<IBlock>>;
    if (blocks) {
      blocks.push(newBlock);
    }
  }, []);
  const updateBlock = useMutation(({ storage }, params: Params) => {
    const blocks = storage.get("blocks") as LiveList<LiveObject<IBlock>>;
    if (blocks) {
      const index = blocks.findIndex((block) => block.get("id") === params.id);
      const block = blocks.get(index);
      if (block) {
        const blockObject = block.toObject();
        const newLiveBlock = new LiveObject<IBlock>({
          ...blockObject,
          position: params.position || blockObject.position || { x: 0, y: 0 },
          size: params.size ||
            blockObject.size || {
              width: blockConfig.width,
              height: blockConfig.height,
            },
          scale: params.scale || blockObject.scale,
          points: params.points || blockObject.points || [],
          agent: params.agent || blockObject.agent,
          text: params.text || blockObject.text,
          connections: params.connections || blockObject.connections,
        });
        blocks.set(index, newLiveBlock);
      }
    }
  }, []);

  const deleteBlock = useMutation(({ storage }, blocksToDelete: string[]) => {
    unSelectAllNodes(id);
    blocksToDelete.forEach((blockId) => {
      const blocks = storage.get("blocks") as LiveList<LiveObject<IBlock>>;
      if (blocks) {
        const index = blocks.findIndex((block) => block.get("id") === blockId);
        const block = blocks.get(index);
        const blockObject = block?.toObject() as IBlock;
        if (!blockObject) return;
        if (blockObject.agent?.id) {
          if (blockObject.agent.status === AgentStatus.IN_WORKFLOW) {
            toast({
              title: "Cannot delete agent",
              description:
                "Agents inside a workflow cannot be deleted. Delete the workflow first.",
            });
            return;
          }
          if (blockObject.type === BlockTypes.FRAME) {
            const children = _frameChildren?.getFrameChildBlocks(
              id,
              blockObject
            );
            deleteWorkflow(id, blockObject as IBlock, children || [], () => {
              blocks.delete(index);
            });
          } else {
            deleteAgent(blockObject as IBlock, () => {
              blocks.delete(index);
            });
          }
        } else {
          blocks.delete(index);
        }
      }
    });
  }, []);

  useEffect(() => {
    BlockEventListener(id, (detail) => {
      if (detail.eventType === BlockEvents.CREATE) {
        createBlock(detail.data);
      }
      if (detail.eventType === BlockEvents.UPDATE) {
        updateBlock(detail.data);
      }
      if (detail.eventType === BlockEvents.DELETE) {
        deleteBlock(detail.data.blocksToDelete || []);
      }
    });

    return () => {
      removeBlockEventListener(id);
    };
  }, [id, createBlock, updateBlock, deleteBlock]);
};
