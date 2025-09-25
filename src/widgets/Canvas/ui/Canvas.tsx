import Konva from "konva";
import { Stage, Layer } from "react-konva";
import { getLayerId } from "entities/layer";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { scaleStageOnScroll, unScalePosition } from "features/scale";
import { moveStageOnScroll } from "features/position";
import {
  handleTouchDown,
  handleTouchEnd,
  handleTouchMove,
} from "features/touch";
import {
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
} from "features/pointer";
import { drawLines, GridLayer } from "features/grid";
import { getStageElementId, getStageIdFromEvent } from "entities/stage";
import { getCanvasContainerId, hideCanvasCurtain } from "../lib";
import { setStageSize } from "features/size";
import { observeResize, type Position } from "shared/model";
import { useParams } from "react-router-dom";
import { Block } from "../../Block";
import { BlockTypes, getFrameBlockNodes, type IBlock } from "entities/block";
import {
  removeBlockEventListener,
  useBlockMutation,
} from "features/block-mutation";
import { AvatarList } from "features/avatar-list";
import { Presences } from "features/presence";
import {
  ClientSideSuspense,
  RoomProvider,
  useUpdateMyPresence,
  useStorage,
} from "@liveblocks/react/suspense";
import { LiveList } from "@liveblocks/client";
import { Loading, Transformer } from "shared";
import { useViewer } from "entities/viewer";
import { setConnectionAnchors } from "features/connection/model/connection-anchor";
import { Line } from "features/line";
import { SpaceType } from "entities/space";
import { LeftRail } from "./LeftRail";
import { setFrameChildrenDiffs } from "features/frame";
import type { Group } from "konva/lib/Group";
import { InfoDrawer } from "widgets/InfoDrawer";
import { ZOOM_DURATION, zoomToFit } from "features/zoom";
import { CanvasCurtain } from "./CanvasCurtain";
import { Activity } from "widgets/Activity";
import { ToggleOptions, ViewToggle } from "./ViewToggle";
import { Toolbar } from "widgets/Toolbar";
import { getAgents } from "entities/agent";

export interface CanvasProps {
  id: string;
}

export const LiveCanvas = () => {
  const { viewer } = useViewer();
  const params = useParams();

  const id = useMemo(() => {
    return params.id || "default";
  }, [params]);

  const cancelWheel = useCallback(
    (e: WheelEvent) => {
      if (!id) return;
      // Prevent zoom scrolling of DOM elements
      if (e.ctrlKey) {
        e.preventDefault();
      }
    },
    [id]
  );

  useEffect(() => {
    document
      .getElementById("root")
      ?.addEventListener("wheel", cancelWheel, true);

    return () => {
      document
        .getElementById("root")
        ?.removeEventListener("wheel", cancelWheel, true);
    };
  }, [id, cancelWheel]);
  return (
    <RoomProvider
      id={id}
      initialPresence={{
        user: {
          firstName: viewer?.firstName || "Guest",
          lastName: viewer?.lastName || "User",
          email: viewer?.emailAddresses[0].emailAddress || "",
          id: viewer?.id || "guest",
          imageUrl: viewer?.imageUrl || "https://via.placeholder.com/150",
        },
        cursor: null,
      }}
      initialStorage={{
        blocks: new LiveList([]),
      }}
    >
      <ClientSideSuspense fallback={<Loading />}>
        <Canvas id={id} />
      </ClientSideSuspense>
    </RoomProvider>
  );
};

export const Canvas = (props: CanvasProps) => {
  const { id } = props;
  const [view, setView] = useState<ToggleOptions>(ToggleOptions.WORKFLOW);
  const blocks = useStorage((storage) => storage.blocks);
  console.log("Blocks:", blocks);
  useBlockMutation(id);
  const params = useParams();
  const type = useMemo(() => {
    return params.type || SpaceType.WORKFLOW;
  }, [params]);

  const layerRef = useRef<Konva.Layer>(null);
  const ref = useRef<HTMLDivElement>(null);
  const resizeObserver = useRef<ResizeObserver>(null);
  const updatePresence = useUpdateMyPresence();
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    // stop default scrolling
    e.evt.preventDefault();
    if (e.evt.ctrlKey || e.evt.metaKey) {
      scaleStageOnScroll(e);
    } else {
      moveStageOnScroll(e);
    }
    const id = getStageIdFromEvent(e);
    if (!id) return;
    setConnectionAnchors(id);
  };

  const fetchAgents = async () => {
    const agents = await getAgents();
    console.log("Agents:", agents);
  };

  useEffect(() => {
    fetchAgents();
    // Setting initial stage size based on the container size
    const elem = ref.current;
    if (elem) {
      const containerNodeWidth = elem.clientWidth;
      const containerNodeHeight = elem.clientHeight;
      if (containerNodeWidth && containerNodeHeight) {
        setStageSize(id, {
          width: elem.clientWidth,
          height: elem.clientHeight,
        });
      }
      resizeObserver.current = observeResize(elem, () => {
        setStageSize(id, {
          width: elem.clientWidth,
          height: elem.clientHeight,
        });
        drawLines(id);
      });
    }
    const blockNodes = getFrameBlockNodes(id);
    blockNodes?.forEach((node) => {
      setFrameChildrenDiffs(node as Group);
    });
    zoomToFit({ pageId: id, padding: 100 });
    setTimeout(() => {
      hideCanvasCurtain(id);
    }, ZOOM_DURATION + 100);
    return () => {
      removeBlockEventListener(id);
      resizeObserver.current?.disconnect();
      ref.current = null;
    };
  }, [id]);

  const handlePresenceUpdate = useCallback(
    (position: Position) => {
      const unScaledPosition = unScalePosition(id, position);
      updatePresence({
        cursor: {
          ...unScaledPosition,
        },
      });
    },
    [id, updatePresence]
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      handlePresenceUpdate({ x: e.clientX, y: e.clientY });
    },
    [handlePresenceUpdate]
  );
  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [onPointerMove]);

  return (
    <div
      className="w-full h-full relative bg-background-500 overflow-hidden"
      ref={ref}
      id={getCanvasContainerId(id)}
    >
      <Stage
        type={type}
        onTouchStart={handleTouchDown}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        id={getStageElementId(id)}
      >
        {/* Grid layer */}
        {type === SpaceType.WORKFLOW && <GridLayer id={id} />}
        <Layer ref={layerRef} id={getLayerId(id)}>
          {blocks &&
            (blocks as IBlock[]).map((block) => {
              if (block.type === BlockTypes.LINE && block.points) {
                return (
                  <Line
                    key={`line-key-${block.id}`}
                    {...block}
                    points={block.points}
                  />
                );
              }
              return <Block key={`block-key-${block.id}`} {...block} />;
            })}
          <Transformer />
          <Presences stageId={id} />
        </Layer>
      </Stage>
      <Toolbar />
      <CanvasCurtain id={props.id} />
      <AvatarList />
      <LeftRail id={props.id} />
      <InfoDrawer id={props.id} />
      <Activity id={props.id} />
      <ViewToggle currentView={view} onToggle={setView} />
    </div>
  );
};
