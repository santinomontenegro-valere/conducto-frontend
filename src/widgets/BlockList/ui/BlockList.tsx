import { useStorage } from "@liveblocks/react";
import { BlockTypes, type IBlock } from "entities/block";
import { findNode } from "entities/node";
import { Square, Type, Spline, Frame } from "lucide-react";
import { convertToHtml } from "features/text";
import { focusNode } from "features/zoom";

export interface BlockListProps {
  id: string;
}

export const BlockList = (props: BlockListProps) => {
  const blocks = useStorage((storage) => storage.blocks);

  return (
    <div className="flex flex-col gap-1 overflow-y-auto scrollbar">
      {blocks &&
        (blocks as IBlock[]).map((block) => (
          <div
            draggable
            className="w-full h-fit text-sm flex items-center"
            key={`left-rail-block-${block.id}`}
          >
            <div
              onClick={() => {
                const node = findNode(props.id, block.id);
                if (node) {
                  focusNode({ node, padding: 40, shouldAnimate: true });
                }
              }}
              className="cursor-pointer flex items-center gap-2 w-full px-2 py-1 hover:bg-background-300 rounded-sm"
            >
              {block.type === BlockTypes.TEXT && <Type size={14} />}
              {block.type === BlockTypes.RECTANGLE && <Square size={14} />}
              {block.type === BlockTypes.FRAME && <Frame size={14} />}
              {block.type === BlockTypes.LINE && <Spline size={14} />}
              {block.agent?.name && (
                <span
                  dangerouslySetInnerHTML={{
                    __html: convertToHtml(block.agent?.name),
                  }}
                />
              )}
              {!block.agent?.name ? (
                block.text ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: convertToHtml(block.text),
                    }}
                  />
                ) : (
                  <span>Unknown</span>
                )
              ) : null}
            </div>
          </div>
        ))}
    </div>
  );
};
