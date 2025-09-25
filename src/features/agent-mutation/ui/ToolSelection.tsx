import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "shared";
import { getActionGroups } from "entities/tools";
import type { IActionGroup } from "entities/tools/model/tools.types";
import { getToolSelectionTriggerElementId } from "../lib/tool-selection.element";
import type { IBlock } from "entities/block";

interface ToolSelectionProps {
  block: IBlock | null;
}

export const ToolSelection = (props: ToolSelectionProps) => {
  const [selected, setSelected] = useState<IActionGroup | null>(null);
  const [data, setData] = useState<IActionGroup[]>([]);
  const fetchData = async () => {
    const data = await getActionGroups();
    if (data.items.length > 0) {
      setData(data.items);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const actionGroups = props.block?.agent?.actionGroupIds || [];
    if (actionGroups && actionGroups.length > 0) {
      const lastSelected = data.find(
        (group) => group.id === actionGroups[actionGroups.length - 1]
      );
      if (lastSelected) {
        setSelected(lastSelected);
      } else {
        setSelected(null);
      }
    }
  }, [props.block, data]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id={getToolSelectionTriggerElementId()}
        itemID={selected?.id}
        asChild
      >
        <Button variant={"outline"}>
          {selected?.actionGroupName || "Select action group"} <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {data.map((group) => (
          <DropdownMenuItem key={group.id} onSelect={() => setSelected(group)}>
            {group.actionGroupName}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
