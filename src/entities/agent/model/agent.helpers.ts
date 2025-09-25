import { type IBlock } from "entities/block";

export const getAgentIdFromBlock = (block: IBlock) => {
  if (!block.agent) return null;
  return block.agent.id;
};
