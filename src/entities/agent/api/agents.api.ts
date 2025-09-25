import { env } from "app/config";

export const getAgents = async () => {
  return fetch(`${env.api.http}/api/v1/agents`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((res) => res.json())
    .then((data) => data.items);
};
