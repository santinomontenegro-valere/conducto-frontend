import Quill from "quill";

export interface TextEditorProps {
  id: string;
  placeholder: string;
  readOnly: boolean;
}

export const TextEditor = (props: TextEditorProps) => {
  const existingQuill = getEditor(props.id);
  const quill =
    existingQuill ||
    new Quill(`#${props.id}`, {
      placeholder: props.placeholder,
      bounds: `#${props.id}`,
      theme: "snow",
      readOnly: props.readOnly,
    });

  return quill;
};

export const getEditor = (id: string) => {
  const editorContainer = document.getElementById(id);
  if (!editorContainer) return null;
  return Quill.find(editorContainer) as Quill;
};
