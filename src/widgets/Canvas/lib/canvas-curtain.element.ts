export const getCanvasCurtainId = (id: string) => {
  return `canvas-curtain-${id}`;
};

export const getCanvasCurtainElement = (id: string) => {
  return document.getElementById(getCanvasCurtainId(id));
};

export const hideCanvasCurtain = (id: string) => {
  const canvasCurtain = getCanvasCurtainElement(id);
  if (canvasCurtain) {
    canvasCurtain.classList.add("opacity-0");
  }
};
