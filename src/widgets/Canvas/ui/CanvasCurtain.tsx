import { getCanvasCurtainId } from "../lib";

export interface CanvasCurtainProps {
  id: string;
}

export const CanvasCurtain = (props: CanvasCurtainProps) => {
  return (
    <div
      id={getCanvasCurtainId(props.id)}
      className="absolute left-0 top-0 w-full h-full bg-background-400 pointer-events-none transition-opacity duration-500"
    />
  );
};
