import { type AgentStatus, statusConfig } from "entities/agent";
import { cn } from "shared";

export interface IBlockStatusProps {
  className?: string;
  status: AgentStatus;
}

export const BlockStatus = (props: IBlockStatusProps) => {
  const color = statusConfig[props.status]?.color || "text-gray-400";
  return (
    <p
      className={cn(
        "text-xs font-medium uppercase flex items-center gap-1",
        color,
        props.className
      )}
    >
      <span className="font-bold text-xl">&#x2022;</span> {props.status}
    </p>
  );
};
