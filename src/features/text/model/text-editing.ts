import type { IAgent } from "entities/agent";
import { updateBlock } from "features/block-mutation";
import { debounce } from "lodash";

export interface TextChangeParams {
  stageId: string;
  id: string;
  agent: IAgent;
}

export const debounceChange = debounce((params: TextChangeParams) => {
  const { stageId, id, agent } = params;
  updateBlock(stageId, {
    id,
    agent,
  });
}, 300);
