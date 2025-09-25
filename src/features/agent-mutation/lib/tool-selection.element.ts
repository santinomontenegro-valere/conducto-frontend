export const getToolSelectionTriggerElementId = () => "tool-selection-trigger";

export const getToolSelectionTriggerElement = () => {
  return document.getElementById(getToolSelectionTriggerElementId());
};

export const getToolSelectionTriggerItemId = () => {
  return getToolSelectionTriggerElement()?.getAttribute("itemID");
};
