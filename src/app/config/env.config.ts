export const env = {
  api: {
    http: import.meta.env.VITE_API_HTTP || "http://localhost:5000",
  },
  liveblocks: {
    publicApiKey: import.meta.env.VITE_LIVEBLOCKS_PUBLIC_KEY || "",
  },
  clerk: {
    publishableKey: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "pk_test_Y3V0ZS1vcG9zc3VtLTI0LmNsZXJrLmFjY291bnRzLmRldiQ",
  },
};
