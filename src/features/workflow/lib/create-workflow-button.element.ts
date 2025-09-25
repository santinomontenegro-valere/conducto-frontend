export const getCreateWorkflowButtonId = () => {
  return "create-workflow-button";
};

export const getCreateWorkflowButtonElement = () => {
  return document.getElementById(getCreateWorkflowButtonId());
};

export const showCreateWorkflowButton = () => {
  const button = getCreateWorkflowButtonElement();
  if (button) {
    button.style.display = "block";
  }
};

export const hideCreateWorkflowButton = () => {
  const button = getCreateWorkflowButtonElement();
  if (button) {
    button.style.display = "none";
  }
};
