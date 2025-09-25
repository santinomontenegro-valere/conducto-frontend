import { forwardRef } from "react";
import { Progress } from "shared";
import { BlockStatus } from "./BlockStatus";
import { convertToHtml } from "features/text";
import "./BlockContent.css";
import { AgentStatus, statusConfig, type IAgent } from "entities/agent";
import { SquareArrowOutUpRight } from "lucide-react";
import { openInfoDrawer } from "widgets/InfoDrawer";

export interface IBlockContentProps {
  agent?: IAgent;
  progress: number;
}

export const BlockContent = forwardRef<HTMLDivElement, IBlockContentProps>(
  (props, ref) => {
    return (
      <div ref={ref} className="w-full h-full flex flex-col px-4 pb-4 pt-2">
        <SquareArrowOutUpRight
          onClick={() => {
            openInfoDrawer();
          }}
          size={18}
          className="absolute top-3 right-3 stroke-white opacity-50 hover:opacity-100 cursor-pointer"
        />
        {/* Header section */}
        <BlockStatus status={props.agent?.status || AgentStatus.NOT_DEFINED} />
        <h1 className="font-bold text-2xl mt-2 text-white">
          <span
            dangerouslySetInnerHTML={{
              __html: props.agent?.name
                ? convertToHtml(props.agent.name)
                : "Unknown Agent",
            }}
          />
        </h1>

        {/* Description section - flex-grow to take available space */}
        <div className="flex-grow overflow-auto my-2 mask-bottom scrollbar">
          <div
            className="description-text"
            dangerouslySetInnerHTML={{
              __html: props.agent?.description
                ? convertToHtml(props.agent.description)
                : "Define what this agent does",
            }}
          />
        </div>

        {/* Footer - always visible */}
        <div className="mt-auto">
          <Progress
            color={
              statusConfig[props.agent?.status || AgentStatus.NOT_DEFINED].var
            }
            value={props.progress}
          />
        </div>
      </div>
    );
  }
);
