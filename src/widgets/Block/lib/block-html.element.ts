export const getBlockHtmlName = () => {
  return "block-html";
};

export const getAllBlockHtmlElements = () => {
  return document.getElementsByClassName(getBlockHtmlName());
};

export const showAllBlockHtmlElements = () => {
  const elements =
    getAllBlockHtmlElements() as HTMLCollectionOf<HTMLDivElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.opacity = "1";
  }
};

export const hideAllBlockHtmlElements = () => {
  const elements =
    getAllBlockHtmlElements() as HTMLCollectionOf<HTMLDivElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.opacity = "0";
  }
};

export const getBlockHtmlId = (id: string) => {
  return `block-html-${id}`;
};

export const getBlockHtmlElement = (id: string) => {
  return document.getElementById(getBlockHtmlId(id));
};
