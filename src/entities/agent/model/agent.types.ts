export enum AgentType {
  STATIC = "static",
  INLINE = "inline",
}

export enum AgentStatus {
  NOT_DEFINED = "not-defined",
  READY = "ready",
  IN_WORKFLOW = "in-workflow",
  RUNNING = "running",
  PAUSED = "paused",
  COMPLETED = "completed",
  FAILED = "failed",
}

export type IAgent = {
  id: string;
  name: string;
  description: string;
  status: AgentStatus;
  type: AgentType;
  foundationModel?: string;
  promptInstructions: string;
  capabilities?: string[];
  promptTemplates?: {
    defaultTemplate: string;
  };
  actionGroupIds: string[];
  history?: string[];
};
