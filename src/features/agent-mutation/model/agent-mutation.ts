import { env } from "app/config";
import { AgentStatus, AgentType } from "entities/agent";
import type { IBlock } from "entities/block";
import { updateBlock } from "features/block-mutation";
import { convertToHtml } from "features/text";
import { toast } from "shared/ui";
import { getToolSelectionTriggerItemId } from "../lib/tool-selection.element";

interface CreateUpdateArgs {
  stageId: string;
  block: IBlock;
  method: "POST" | "PUT";
  callback?: () => void;
}

export const createUpdateRequest = async ({
  stageId,
  block,
  method,
  callback,
}: CreateUpdateArgs) => {
  const actionGroupId = getToolSelectionTriggerItemId();
  const getNewActionGroupIds = () => {
    if (block.agent?.actionGroupIds && block.agent?.actionGroupIds.length > 0) {
      if (
        actionGroupId &&
        !block.agent.actionGroupIds.includes(actionGroupId)
      ) {
        return [...block.agent.actionGroupIds, actionGroupId];
      } else {
        return block.agent.actionGroupIds;
      }
    }
    return actionGroupId ? [actionGroupId] : [];
  };

  fetch(
    block.agent?.id
      ? `${env.api.http}/api/v1/agents/${block.agent.id}`
      : `${env.api.http}/api/v1/agents`,
    {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: convertToHtml(block.agent?.name || "New Agent"),
        description: convertToHtml(block.agent?.description || ""),
        foundationModel: "anthropic.claude-3-sonnet-20240229-v1:0",
        promptInstructions: {
          instructions: convertToHtml(block.agent?.promptInstructions || ""),
        },
        capabilities: [],
        actionGroupIds: getNewActionGroupIds(),
        type: "static",
      }),
    }
  )
    .then((res) => res.json())
    .then((data) => {
      if (data.agentId) {
        updateBlock(stageId, {
          id: block.id,
          agent: {
            ...block.agent,
            name: block.agent?.name || "",
            description: block.agent?.description || "",
            type: block.agent?.type || AgentType.STATIC,
            status: AgentStatus.READY,
            promptInstructions: block.agent?.promptInstructions || "",
            actionGroupIds: getNewActionGroupIds(),
            id: data.id,
          },
        });
        toast({
          title: `Agent ${data.name} ${
            block.agent?.id ? "updated" : "created"
          }`,
        });
      } else {
        toast({ title: `Error: ${data.detail}` });
      }

      if (callback) callback();
    });
};

export const createAgent = async (
  stageId: string,
  block: IBlock,
  callback?: () => void
) => {
  createUpdateRequest({ stageId, block, method: "POST", callback });
};

export const updateAgent = async (
  stageId: string,
  block: IBlock,
  callback?: () => void
) => {
  createUpdateRequest({ stageId, block, method: "PUT", callback });
};

export const deleteAgent = (block: IBlock, callback?: () => void) => {
  fetch(`${env.api.http}/api/v1/agents/${block.agent?.id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.name) {
        callback?.();
        toast({ title: `Agent ${data.name} deleted` });
      } else {
        toast({ title: `Error: ${data.detail}` });
      }
    });
};
