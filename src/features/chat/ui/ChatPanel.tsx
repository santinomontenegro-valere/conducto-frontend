import { useCallback, useMemo, useState } from "react";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { sendChatMessage } from "../model/chat.api";
import type { ChatMessage } from "../model/chat.types";

interface ChatPanelProps {
  threadId?: string; // agent/workflow id
}

export const ChatPanel = (props: ChatPanelProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const disabled = useMemo(() => !props.threadId, [props.threadId]);

  const onSend = useCallback(
    async (text: string) => {
      if (!props.threadId) return;
      const userMsg: ChatMessage = {
        id: `${Date.now()}-u`,
        role: "user",
        text,
        ts: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);
      try {
        const resp = await sendChatMessage({ threadId: props.threadId, message: text });
        setMessages((prev) => [...prev, ...(resp.messages || [])]);
      } catch (e: any) {
        const errMsg: ChatMessage = {
          id: `${Date.now()}-e`,
          role: "assistant",
          text: e?.message || "Chat failed",
          ts: Date.now(),
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setLoading(false);
      }
    },
    [props.threadId]
  );

  return (
    <div className="w-full">
      <div className="w-full text-sm font-bold flex items-center justify-between gap-2 my-2">
        Chat
        <button
          className="text-xs px-2 py-0.5 rounded border border-gray-600"
          onClick={() => setIsOpen((v) => !v)}
        >
          {isOpen ? "Hide" : "Show"}
        </button>
      </div>
      {isOpen && (
        <div className="flex flex-col h-72">
          <MessageList messages={messages} isLoading={loading} />
          <MessageInput disabled={disabled} onSend={onSend} />
        </div>
      )}
    </div>
  );
};


