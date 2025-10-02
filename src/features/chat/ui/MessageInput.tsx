import { useCallback, useState } from "react";

interface MessageInputProps {
  disabled?: boolean;
  onSend: (text: string) => void;
}

export const MessageInput = (props: MessageInputProps) => {
  const [value, setValue] = useState("");

  const send = useCallback(() => {
    const text = value.trim();
    if (!text || props.disabled) return;
    props.onSend(text);
    setValue("");
  }, [value, props.disabled, props.onSend]);

  return (
    <div className="mt-2 flex items-center gap-2">
      <input
        className="flex-1 bg-transparent border border-gray-600 rounded px-2 py-1 text-sm outline-none"
        placeholder={props.disabled ? "Select a workflow to chat" : "Type a message…"}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") send();
        }}
        disabled={props.disabled}
      />
      <button
        className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600"
        onClick={send}
        disabled={props.disabled}
      >
        Send
      </button>
    </div>
  );
};


