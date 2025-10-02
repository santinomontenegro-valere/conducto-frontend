import { env } from "app/config";
import type { ChatMessage } from "./chat.types";

type ChatResponse = {
  messages: ChatMessage[];
  suggestions?: string[];
};

export async function sendChatMessage(params: {
  threadId: string;
  message: string;
  context?: Record<string, any>;
}): Promise<ChatResponse> {
  const res = await fetch(`${env.api.http}/api/v1/strategy/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(detail || `Chat request failed: ${res.status}`);
  }
  return res.json();
}


