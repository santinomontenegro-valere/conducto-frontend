import { Layer } from "react-konva";
import { Layer as LayerType } from "konva/lib/Layer";
import { drawLines, getGridLayerId } from "../model";
import { useEffect, useRef } from "react";
import { getStage } from "entities/stage";

interface GridLayerProps {
  id: string;
}

export const GridLayer = (props: GridLayerProps) => {
  const ref = useRef<LayerType>(null);

  useEffect(() => {
    const stage = getStage(props.id);
    stage?.on("xChange yChange scaleXChange scaleYChange", () => {
      drawLines(props.id);
    });

    return () => {
      stage?.off("xChange yChange scaleXChange scaleYChange");
    };
  }, [props.id]);

  return <Layer ref={ref} id={getGridLayerId(props.id)} />;
};
