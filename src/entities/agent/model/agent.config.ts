import { getColor } from "shared";
import { AgentStatus, AgentType, type IAgent } from "./agent.types";

export const blankAgent: IAgent = {
  id: "",
  name: "",
  description: "",
  status: AgentStatus.NOT_DEFINED,
  type: AgentType.STATIC,
  foundationModel: "anthropic.claude-3-sonnet-20240229-v1:0",
  promptInstructions: "",
  actionGroupIds: ["bf155463-0a2d-4694-80e4-df67aa0530d1"],
};

export const statusConfig: {
  [key in AgentStatus]: {
    label: string;
    var: string;
    bg: string;
    color: string;
  };
} = {
  [AgentStatus.NOT_DEFINED]: {
    label: "Not Defined",
    var: "gray-400",
    bg: getColor("--color-gray-400"),
    color: "text-gray-400",
  },
  [AgentStatus.READY]: {
    label: "Waiting",
    var: "primary-100",
    bg: getColor("--color-primary-100"),
    color: "text-primary-100",
  },
  [AgentStatus.RUNNING]: {
    label: "Running",
    var: "green-400",
    bg: getColor("--color-green-400"),
    color: "text-green-400",
  },
  [AgentStatus.COMPLETED]: {
    label: "Completed",
    var: "blue-400",
    bg: getColor("--color-blue-400"),
    color: "text-blue-400",
  },
  [AgentStatus.FAILED]: {
    label: "Failed",
    var: "red-400",
    bg: getColor("--color-red-400"),
    color: "text-red-400",
  },
  [AgentStatus.IN_WORKFLOW]: {
    label: "In Workflow",
    var: "purple-400",
    bg: getColor("--color-purple-400"),
    color: "text-purple-400",
  },
  [AgentStatus.PAUSED]: {
    label: "Paused",
    var: "orange-400",
    bg: getColor("--color-orange-400"),
    color: "text-orange-400",
  },
};
