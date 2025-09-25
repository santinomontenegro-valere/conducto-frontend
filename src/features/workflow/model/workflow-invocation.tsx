import { AgentStatus, AgentType } from "entities/agent";
import type { IBlock } from "entities/block";
import { updateBlock } from "features/block-mutation";
import { env } from "app/config";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Separator,
  toast,
} from "shared";
import { toast as sonnerToast } from "sonner";

export const invokeWorkflow = (
  stageId: string,
  block: IBlock,
  input: string,
  callback: () => void
) => {
  fetch(`${env.api.http}/api/v1/invoke/workflow/${block.agent?.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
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
          history: [...(block.agent?.history || []), data.completion],
          id: block.agent?.id || "",
        },
      });
      callback();
      toast({
        title: "Workflow completed!",
        button: (
          <Dialog onOpenChange={(open) => !open && sonnerToast.dismiss()}>
            <DialogTrigger>
              {" "}
              <Button>See response</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Response</DialogTitle>
                <Separator className="my-2" />
                <DialogDescription className="max-h-[calc(100vh-20rem)] overflow-y-auto mask-bottom">
                  <div className="w-full h-fit p-2">
                    <span
                      dangerouslySetInnerHTML={{
                        __html: data.completion.replace(/\n/g, "<br/>"),
                      }}
                    />
                    <Separator className="my-2" />
                  </div>
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        ),
      });
    });
};
