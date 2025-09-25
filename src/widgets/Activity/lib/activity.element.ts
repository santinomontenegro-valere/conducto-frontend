export const getActivityElementId = () => "activity-element";

export const getActivityElement = () =>
  document.getElementById(getActivityElementId());

export const showActivityElement = () => {
  const el = getActivityElement();
  if (!el) return;
  el.classList.remove("opacity-0");
  el.classList.add("opacity-100");
  el.classList.remove("pointer-events-none");
};

export const hideActivityElement = () => {
  const el = getActivityElement();
  if (!el) return;
  el.classList.remove("opacity-100");
  el.classList.add("opacity-0");
  el.classList.add("pointer-events-none");
};
