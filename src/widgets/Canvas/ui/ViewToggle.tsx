import { useEffect } from "react";
import {
  hideActivityElement,
  showActivityElement,
} from "widgets/Activity/lib/activity.element";

export enum ToggleOptions {
  WORKFLOW = "Workflow",
  ACTIVITY = "Activity",
}

interface ViewToggleProps {
  currentView: ToggleOptions;
  onToggle: (view: ToggleOptions) => void;
}

export const ViewToggle = (props: ViewToggleProps) => {
  const { currentView, onToggle } = props;

  useEffect(() => {
    if (currentView === ToggleOptions.ACTIVITY) {
      showActivityElement();
    } else {
      hideActivityElement();
    }
  }, [currentView]);

  return (
    <div className="absolute top-0 m-4 left-1/2 -translate-x-1/2 flex items-center text-sm text-white hidden">
      <div
        className={`w-fit py-2 px-4 rounded-2xl cursor-pointer ${
          currentView === ToggleOptions.WORKFLOW ? "bg-bunker-500" : ""
        }`}
        onClick={() => onToggle(ToggleOptions.WORKFLOW)}
      >
        Workflows
      </div>
      <div
        className={`w-fit py-2 px-4 rounded-2xl cursor-pointer ${
          currentView === ToggleOptions.ACTIVITY ? "bg-bunker-500" : ""
        }`}
        onClick={() => onToggle(ToggleOptions.ACTIVITY)}
      >
        Activity
      </div>
    </div>
  );
};
