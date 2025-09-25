import { Delta } from "quill";
import { QuillDeltaToHtmlConverter } from "quill-delta-to-html";
import { getEditor } from "../ui";
import { getQuillId } from "./text.element";
import { isJsonString } from "shared";

export const QuillToHtmlConfig = {
  paragraphTag: "",
  encodeHtml: true,
};

export const getDeltaFromText = (text: string): Delta | null => {
  if (isJsonString(text)) {
    const contents = JSON.parse(text);
    if (contents?.ops) return contents;
    else return null;
  }
  return null;
};

export const setQuillContents = (id: string, text: string) => {
  const currentContents = getEditor(getQuillId(id))?.getContents();
  const currentText = getEditor(getQuillId(id))?.getText();
  const quill = getEditor(getQuillId(id));
  if (quill && text) {
    if (isJsonString(text)) {
      if (currentContents && JSON.stringify(currentContents) === text) return;
      const parsedDelta = JSON.parse(text);
      quill.setContents(parsedDelta);
    } else {
      if (currentText && currentText === text) return;
      quill.setText(text);
    }
  }
};

export const convertToHtml = (text: string) => {
  const richText = getDeltaFromText(text);
  if (!richText) return "";
  const converter = new QuillDeltaToHtmlConverter(
    richText.ops,
    QuillToHtmlConfig
  );
  const html = converter.convert();
  return html
    .replaceAll(/&#x27;/g, "'")
    .replaceAll(/&quot;/g, '"')
    .replaceAll(/&#x2F;/g, "/");
};

export const focusTextBlock = (id: string) => {
  const editor = getEditor(id);
  if (editor) {
    editor.focus();
  }
};

export const convertDeltaToHtml = (delta: Delta[]) => {
  const converter = new QuillDeltaToHtmlConverter(delta, QuillToHtmlConfig);
  return converter.convert();
};
