import { memo, useEffect, useRef } from "react";
import type { ChatMessage } from "../model/chat.types";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
}

export const MessageList = memo((props: MessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [props.messages?.length]);

  return (
    <div className="flex-1 overflow-auto pr-1 scrollbar">
      {props.messages.map((m) => (
        <div key={m.id} className="mb-3">
          <div className="text-[10px] uppercase opacity-60">
            {m.role === "user" ? "You" : "Assistant"}
          </div>
          <div className="whitespace-pre-wrap text-sm">{m.text}</div>
        </div>
      ))}
      {props.isLoading && (
        <div className="opacity-70 text-xs">Thinking…</div>
      )}
      <div ref={bottomRef} />
    </div>
  );
});


