import { RailContainer } from "shared";
import { useRef } from "react";
import { Header } from "features/header";
import { getLeftRailId } from "../lib";
import { BlockList } from "widgets/BlockList";
import { SquareDashed } from "lucide-react";
import { zoomToFit } from "features/zoom";
import { ChatPanel } from "features/chat/ui/ChatPanel";
import { getSelectedBlock } from "features/block-mutation";

interface LeftRailProps {
  id: string;
}

export const LeftRail = (props: LeftRailProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const selected = getSelectedBlock(props.id);
  const threadId = selected?.agent?.id;

  return (
    <>
      <RailContainer
        id={getLeftRailId()}
        ref={ref}
        className="backdrop-blur-md scrollbar flex flex-col h-full py-2 pl-6 pr-4 absolute top-0 left-0  border-gray-600 transition-transform duration-300 -translate-x-full"
      >
        <Header />

        <div className="w-full h-fit text-sm font-bold flex items-center justify-between gap-2 my-4">
          Agents and workflows
          <SquareDashed
            onClick={() => {
              zoomToFit({ pageId: props.id, padding: 40, shouldAnimate: true });
            }}
            size={16}
            cursor={"pointer"}
          />
        </div>
        <BlockList {...props} />
        <div className="my-4" />
        <ChatPanel threadId={threadId} />
      </RailContainer>
    </>
  );
};
