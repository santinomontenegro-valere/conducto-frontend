export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  ts: number;
};

export type ChatThread = {
  id: string; // thread id (e.g., workflow/agent id)
  messages: ChatMessage[];
};


