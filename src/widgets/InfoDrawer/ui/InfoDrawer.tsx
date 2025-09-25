import { X, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BlockStatus } from "widgets/Block";
import { getInfoDrawerId } from "../lib";
import { toggleInfoDrawer } from "../model/info-drawer";
import {
  BlockEventListener,
  BlockEvents,
  removeBlockEventListener,
} from "features/block-mutation";
import { convertToHtml, getEditor, getQuillId } from "features/text";
import {
  INFO_DRAWER_DESCRIPTION_ID,
  INFO_DRAWER_INPUT,
  INFO_DRAWER_INSTRUCTIONS_ID,
  INFO_DRAWER_MODEL_ID,
  INFO_DRAWER_TITLE_ID,
  INFO_DRAWER_TYPE_ID,
  useInfoDrawerText,
} from "../model/info-drawer-text";
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Separator,
  toast,
} from "shared";
import { useStorage } from "@liveblocks/react/suspense";
import { BlockTypes, type IBlock } from "entities/block";
import {
  createAgent,
  ToolSelection,
  updateAgent,
} from "features/agent-mutation";
import { createWorkflow, invokeWorkflow } from "features/workflow";
import { AgentStatus } from "entities/agent";
import { useFrameChildren } from "features/frame";
import { usePermissions } from "features/permissions";

interface InfoDrawerProps {
  id: string;
}

export const InfoDrawer = (props: InfoDrawerProps) => {
  const [loading, setLoading] = useState(false);
  const [blockId, setBlockId] = useState<string | null>(null);
  const { isAdmin } = usePermissions();

  useInfoDrawerText({ stageId: props.id, blockId });
  const _frameChildren = useFrameChildren();
  const ref = useRef<HTMLDivElement>(null);
  const blocks = useStorage((storage) => storage.blocks);

  const selectedBlock = useMemo(() => {
    if (!blocks) return null;
    return (blocks as IBlock[]).find((block) => block.id === blockId) || null;
  }, [blocks, blockId]);

  const history = useMemo(() => {
    if (!selectedBlock || !selectedBlock.agent || !selectedBlock.agent.history)
      return [];
    return selectedBlock.agent.history.map((item, i) => {
      return (
        <div className="w-full h-fit p-2" key={`text-${i}`}>
          <span
            dangerouslySetInnerHTML={{
              __html: item?.replace(/\n/g, "<br/>"),
            }}
          />
          <Separator className="my-2" />
        </div>
      );
    });
  }, [selectedBlock]);

  useEffect(() => {
    BlockEventListener(props.id, (detail) => {
      if (detail.eventType === BlockEvents.SELECT) {
        if (!detail.data.id) return;

        setBlockId(detail.data.id);
      }
      if (detail.eventType === BlockEvents.DESELECT) {
        setBlockId(null);
      }
    });

    return () => {
      removeBlockEventListener(props.id);
    };
  }, [props.id]);

  return (
    <div
      id={getInfoDrawerId()}
      ref={ref}
      className="w-full lg:w-1/3 text-white scrollbar h-full overflow-y-auto absolute top-0 right-0 backdrop-blur-md border-l border-bunker-500 transition-transform duration-300 translate-x-full"
    >
      <div className="w-full flex items-center justify-between py-4 px-6 border-b border-bunker-500">
        <div className="font-medium " id={getQuillId(INFO_DRAWER_TITLE_ID)} />

        <X
          onClick={toggleInfoDrawer}
          className=" hover:text-gray-200 cursor-pointer"
        />
      </div>
      <div className="w-full flex items-start justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Description</p>
        <div
          className="flex-2 font-light description"
          id={getQuillId(INFO_DRAWER_DESCRIPTION_ID)}
        />
      </div>
      <div className="w-full flex items-start justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Type</p>
        <div
          className="flex-2 font-light description"
          id={getQuillId(INFO_DRAWER_TYPE_ID)}
        />
      </div>
      <div className="w-full flex items-start justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Model</p>
        <div
          className="flex-2 font-light description"
          id={getQuillId(INFO_DRAWER_MODEL_ID)}
        />
      </div>
      <div className="w-full flex items-start justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Instructions</p>
        <div
          className="flex-2 font-light description"
          id={getQuillId(INFO_DRAWER_INSTRUCTIONS_ID)}
        />
      </div>

      <div
        className={cn(
          "w-full flex items-start justify-between py-4 px-6 border-b border-bunker-500",
          selectedBlock?.type === BlockTypes.FRAME ? "hidden" : ""
        )}
      >
        <p className="flex-1 text-bunker-100">
          Available <br /> Tools
        </p>
        <ToolSelection block={selectedBlock} />
      </div>

      <div className="w-full flex items-center justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Status</p>

        <BlockStatus
          className="flex-2 font-light"
          status={selectedBlock?.agent?.status || AgentStatus.NOT_DEFINED}
        />
      </div>
      <div className="w-full flex items-center justify-between py-4 px-6 border-b border-bunker-500">
        <p className="flex-1 text-bunker-100">Completion History</p>
        <Dialog>
          <DialogTrigger>
            {" "}
            <Button>Explore</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Completion History</DialogTitle>
              <Separator className="my-2" />
              <DialogDescription className="max-h-[calc(100vh-20rem)] overflow-y-auto mask-bottom">
                {history.map((item) => item)}
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
      <div
        className={cn(
          " w-full flex items-center justify-between py-4 px-6 border-b border-bunker-500",
          selectedBlock?.agent?.status === AgentStatus.READY ? "" : "hidden"
        )}
      >
        <p className="flex-1 text-bunker-100">Input</p>
        <div
          className="flex-2 font-light description"
          id={getQuillId(INFO_DRAWER_INPUT)}
        />
        <Button
          size={"sm"}
          loading={loading}
          onClick={() => {
            if (selectedBlock && selectedBlock.type === BlockTypes.FRAME) {
              const input = convertToHtml(
                JSON.stringify(
                  getEditor(getQuillId(INFO_DRAWER_INPUT))?.getContents()
                )
              );
              if (!input) return;
              setLoading(true);
              invokeWorkflow(props.id, selectedBlock, input, () => {
                setLoading(false);
              });
            }
          }}
        >
          <Send size={12} />
        </Button>
      </div>
      <div
        className={cn(
          "w-full flex items-start justify-end py-4 px-6 ",
          !isAdmin ||
            (selectedBlock?.type === BlockTypes.FRAME &&
              selectedBlock.agent?.id)
            ? "hidden"
            : ""
        )}
      >
        <Button
          loading={loading}
          disabled={loading || !isAdmin}
          onClick={() => {
            if (!selectedBlock || !selectedBlock.agent) return;
            setLoading(true);
            if (selectedBlock.type === BlockTypes.FRAME) {
              if (selectedBlock.agent.status === AgentStatus.READY) {
                toast({
                  title: "Cannot update workflow",
                  description:
                    "Workflows can only be created and deleted, not updated.",
                });
                return;
              }
              const children = _frameChildren?.getFrameChildBlocks(
                props.id,
                selectedBlock
              );

              createWorkflow(
                props.id,
                selectedBlock,
                children || [],
                setLoading.bind(null, false)
              );
            } else {
              if (selectedBlock.agent.status !== AgentStatus.NOT_DEFINED) {
                updateAgent(
                  props.id,
                  selectedBlock,
                  setLoading.bind(null, false)
                );
              } else {
                createAgent(
                  props.id,
                  selectedBlock,
                  setLoading.bind(null, false)
                );
              }
            }
          }}
        >
          Save
        </Button>
      </div>
    </div>
  );
};
