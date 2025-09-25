import { env } from "app/config";
import { AgentStatus, AgentType } from "entities/agent";
import type { IBlock } from "entities/block";
import { updateBlock } from "features/block-mutation";
import { convertToHtml } from "features/text";
import { toast } from "shared/ui";

export const createWorkflow = async (
  stageId: string,
  block: IBlock,
  children: IBlock[],
  callback?: () => void
) => {
  fetch(`${env.api.http}/api/v1/workflows`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: convertToHtml(block.agent?.name || "New Agent"),
      description: convertToHtml(block.agent?.description || ""),
      foundationModel: "anthropic.claude-3-sonnet-20240229-v1:0",
      orchestrationInstructions: {
        instructions: convertToHtml(block.agent?.promptInstructions || ""),
      },
      agentIds: children.map((child) => child.agent?.id).filter(Boolean),
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.id) {
        updateBlock(stageId, {
          id: block.id,
          agent: {
            ...block.agent,
            name: block.agent?.name || "",
            description: block.agent?.description || "",
            type: block.agent?.type || AgentType.STATIC,
            status: AgentStatus.READY,
            promptInstructions: block.agent?.promptInstructions || "",
            actionGroupIds: block.agent?.actionGroupIds || [],
            id: data.id,
          },
        });
        children.forEach((child) => {
          updateBlock(stageId, {
            id: child.id,
            agent: {
              ...child.agent,
              name: child.agent?.name || "",
              description: child.agent?.description || "",
              type: child.agent?.type || AgentType.STATIC,
              status: AgentStatus.IN_WORKFLOW,
              promptInstructions: child.agent?.promptInstructions || "",
              actionGroupIds: child.agent?.actionGroupIds || [],
              id: child.agent?.id || "",
            },
          });
        });
        toast({ title: `Workflow ${data.name} created` });
      } else {
        toast({ title: `Error: ${data.detail}` });
      }

      if (callback) callback();
    });
};

export const deleteWorkflow = (
  stageId: string,
  block: IBlock,
  children: IBlock[],
  callback?: () => void
) => {
  fetch(`${env.api.http}/api/v1/workflows/${block.agent?.id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.name) {
        callback?.();
        children.forEach((child) => {
          updateBlock(stageId, {
            id: child.id,
            agent: {
              ...child.agent,
              name: child.agent?.name || "",
              description: child.agent?.description || "",
              type: child.agent?.type || AgentType.STATIC,
              status: AgentStatus.READY,
              promptInstructions: child.agent?.promptInstructions || "",
              actionGroupIds: child.agent?.actionGroupIds || [],
              id: child.agent?.id || "",
            },
          });
        });
      } else {
        toast({ title: `Error: ${data.detail}` });
      }

      toast({ title: `Workflow ${data.name} deleted` });
    });
};
