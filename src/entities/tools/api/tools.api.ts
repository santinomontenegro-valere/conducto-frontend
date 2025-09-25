import { env } from "app/config";
import type { IActionGroup } from "../model/tools.types";

export const getActionGroups = async () => {
  const data = await fetch(`${env.api.http}/api/v1/action-groups`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (data.status >= 200 && data.status < 300) {
    return data.json() as Promise<{ items: IActionGroup[] }>;
  }
  throw new Error("Failed to fetch action groups");
};
