import { Group, Rect } from "react-konva";
import { BlockTypes, blockConfig, type IBlock } from "entities/block";
import {
  getStageIdFromEvent,
  getStageIdFromNode,
  type KonvaDragEvent,
} from "entities/stage";
import { selectNode } from "features/selection";
import { type Group as GroupType } from "konva/lib/Group";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BlockEvents,
  mutationEvent,
  selectBlock,
  updateBlock,
} from "features/block-mutation";
import { onMoveOnGrid } from "features/grid";
import { getRectFromGroup } from "entities/node";
import { Html } from "react-konva-utils";
import { getBlockHtmlElement, getBlockHtmlId, getBlockHtmlName } from "../lib";
import { unScaleSize } from "features/scale";
import { observeResize, type Size } from "shared/model";
import {
  getQlEditorElement,
  getQuillId,
  setQuillContents,
} from "features/text";
import { TextEditor } from "features/text/ui/text-editor";
import {
  cn,
  listenToClickOutside,
  removeClickOutsideListener,
  useIsMobile,
} from "shared";
import { debounce } from "lodash";
import type { Delta } from "quill";
import { Connection, updateConnection } from "features/connection";
import { forceUpdateTransformer, isTransforming } from "entities/transformer";
import { setConnectionAnchors } from "features/connection/model/connection-anchor";
import {
  frameConfig,
  saveFrameChildrenPositions,
  setFrameChildrenDiffs,
  updateFrameChildrenConnections,
} from "features/frame";
import type { Rect as RectType } from "konva/lib/shapes/Rect";
import { BlockContent } from "./BlockContent";
import { usePermissions } from "features/permissions";
import { SquareArrowOutUpRight } from "lucide-react";
import { openInfoDrawer } from "widgets/InfoDrawer";
import { AgentStatus, AgentType, statusConfig } from "entities/agent";

export const Block = (props: IBlock) => {
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const { name, ...rest } = blockConfig;
  const ref = useRef<GroupType>(null);
  const rectRef = useRef<RectType | null>(null);
  const { isAdmin } = usePermissions();
  const isMobile = useIsMobile();

  const onDragMove = (e: KonvaDragEvent) => {
    onMoveOnGrid(e);
    updateConnection(e.target as GroupType);
    updateFrameChildrenConnections(e.target as GroupType);
  };

  const onDragEnd = (e: KonvaDragEvent) => {
    const stageId = getStageIdFromEvent(e);
    if (!stageId) return;
    mutationEvent(stageId, BlockEvents.UPDATE, {
      ...props,
      position: e.target.position(),
    } as IBlock);
    saveFrameChildrenPositions(e.target as GroupType);
  };

  const getUnScaledGroupSize = () => {
    const group = ref.current;
    if (!group) return;
    const stageId = getStageIdFromNode(group);
    if (!stageId) return;
    const clientRect = group.getClientRect();
    if (!clientRect) return;
    return unScaleSize(stageId, {
      width: clientRect.width,
      height: clientRect.height,
    });
  };

  const updateHtmlSizeFromGroup = () => {
    const unScaledGroupSize = getUnScaledGroupSize();
    if (!unScaledGroupSize) return;
    updateHtmlSize(unScaledGroupSize);
  };

  const updateHtmlSize = useCallback(
    (size: Size) => {
      const html = getBlockHtmlElement(props.id);
      if (!html) return;
      html.style.width = `${size.width}px`;
      html.style.height = `${size.height}px`;
    },
    [props.id]
  );

  useEffect(() => {
    if (props.type === BlockTypes.FRAME) return;
    if (props.size.width || props.size.height) {
      updateHtmlSize(props.size);
    }
  }, [props.size, updateHtmlSize, props.type]);

  useEffect(() => {
    const qlEditorElement = getQlEditorElement(props.id);
    if (!qlEditorElement) return;
    return () => {
      removeClickOutsideListener(qlEditorElement);
    };
  }, [props.id, props.type]);

  const debounceChange = useMemo(
    () =>
      debounce((delta: Delta) => {
        const group = ref.current;
        if (!group) return;
        const stageId = getStageIdFromNode(group);
        if (!stageId) return;
        updateBlock(stageId, {
          id: props.id,
          agent: {
            ...props.agent,
            description: props.agent?.description || "",
            type: props.agent?.type || AgentType.STATIC,
            status: props.agent?.status || AgentStatus.NOT_DEFINED,
            promptInstructions: props.agent?.promptInstructions || "",
            actionGroupIds: props.agent?.actionGroupIds || [],
            id: props.agent?.id || "",
            name: JSON.stringify(delta),
          },
        });
      }, 300),
    [props.id, props.agent]
  );

  const handleClickOutside = () => {
    setEditing(false);
  };

  useEffect(() => {
    if (props.agent) setQuillContents(props.id, props.agent.name);
  }, [props.agent, props.id]);

  return (
    <>
      <Group
        onPointerDown={(e) => {
          const stageId = getStageIdFromEvent(e);
          if (!stageId || !ref.current) return;
          selectNode(stageId, ref.current);
        }}
        onTap={() => {
          setEditing(true);
        }}
        onClick={() => {
          setEditing(true);
        }}
        connections={props.connections}
        name={name}
        id={props.id}
        ref={(node) => {
          if (!node) return;
          ref.current = node;
          if (props.type === BlockTypes.FRAME) {
            node.moveToBottom();
          }
        }}
        blockType={props.type}
        status={props.agent?.status}
        text={props.text}
        position={props.position}
        scale={props.scale}
        draggable={
          isAdmin &&
          !isMobile &&
          props.agent?.status !== AgentStatus.IN_WORKFLOW
        }
        onDragMove={onDragMove}
        onDragEnd={onDragEnd}
        onTransform={(e) => {
          const stageId = getStageIdFromEvent(e);
          if (!stageId) return;
          const group = e.target as GroupType;
          const scaleX = group.scaleX();
          const scaleY = group.scaleY();
          if (scaleX === 0 || scaleY === 0) return;
          group.scaleX(1);
          group.scaleY(1);
          const rect = getRectFromGroup(group);
          const width = rect.width() * scaleX;
          const height = rect.height() * scaleY;
          rect.size({ width, height });
          if (props.type !== BlockTypes.FRAME) updateHtmlSizeFromGroup();
          updateConnection(e.target as GroupType);
        }}
        onTransformEnd={(e) => {
          const stageId = getStageIdFromEvent(e);
          if (!stageId) return;
          const group = e.target as GroupType;
          const rect = getRectFromGroup(group);
          updateBlock(stageId, {
            id: props.id,
            position: group.position(),
            size: rect.size(),
            scale: group.scale(),
          });
        }}
      >
        {(props.type === BlockTypes.RECTANGLE ||
          props.type === BlockTypes.TEXT) && (
          <Rect
            ref={(node) => {
              if (!node) return;
              rectRef.current = node as RectType;
            }}
            strokeEnabled={props.type !== BlockTypes.TEXT}
            {...rest}
            stroke={
              statusConfig[props.agent?.status || AgentStatus.NOT_DEFINED].bg ||
              rest.stroke
            }
            fill={props.type === BlockTypes.TEXT ? "transparent" : rest.fill}
            cornerRadius={6}
            width={props.size.width}
            height={props.size.height}
          />
        )}
        {props.type === BlockTypes.FRAME && (
          <Rect
            ref={(node) => {
              if (!node) return;
              rectRef.current = node as RectType;
              setTimeout(() => {
                setFrameChildrenDiffs(node.parent as GroupType);
              });
            }}
            stroke={
              props.agent?.status
                ? statusConfig[props.agent?.status || AgentStatus.NOT_DEFINED]
                    .bg
                : frameConfig.stroke
            }
            strokeWidth={frameConfig.strokeWidth}
            dash={frameConfig.dash}
            fill={frameConfig.fill}
            cornerRadius={frameConfig.cornerRadius}
            width={props.size.width}
            height={props.size.height}
          />
        )}

        <Html
          divProps={{
            id: getBlockHtmlId(props.id),
            className: getBlockHtmlName(),
            style: {
              pointerEvents:
                editing || props.type === BlockTypes.FRAME ? "auto" : "none",
              borderRadius: "6px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "var(--color-gray-300)",
              zIndex: 0,
            },
          }}
        >
          {props.type === BlockTypes.FRAME ? (
            <div
              className={cn(
                props.type === BlockTypes.FRAME ? "above-block" : "",
                "flex items-center gap-2"
              )}
            >
              <div
                id={getQuillId(props.id)}
                ref={(node) => {
                  if (!node || loaded) return;
                  const quill = TextEditor({
                    id: getQuillId(props.id),
                    placeholder:
                      props.type === BlockTypes.FRAME
                        ? "Workflow name"
                        : "Add text",
                    readOnly: !isAdmin,
                  });
                  if (props.agent?.name)
                    setQuillContents(props.id, props.agent.name);
                  quill.on("text-change", (_, __, source) => {
                    if (source !== "user") return;

                    const contents = quill.getContents();
                    debounceChange(contents);
                  });
                  setLoaded(true);

                  listenToClickOutside(node, handleClickOutside);
                  const htmlElement = getBlockHtmlElement(props.id);
                  if (props.type === BlockTypes.TEXT && htmlElement) {
                    observeResize(htmlElement, () => {
                      const rectNode = rectRef.current;
                      if (!rectNode) return;
                      const stageId = getStageIdFromNode(rectNode);
                      if (!stageId) return;
                      if (isTransforming(stageId)) return;
                      rectNode.width(htmlElement.offsetWidth);
                      rectNode.height(htmlElement.offsetHeight);
                      forceUpdateTransformer(stageId);
                      setConnectionAnchors(stageId);
                    });
                  }
                }}
              />
              <SquareArrowOutUpRight
                onClick={() => {
                  const group = ref.current;
                  if (!group) return;
                  const stageId = getStageIdFromNode(group);
                  if (!stageId) return;
                  selectBlock(stageId, {
                    id: group.id(),
                    type: props.type,
                  });
                  openInfoDrawer();
                }}
                size={14}
                className=" stroke-gray-200 opacity-50 hover:opacity-100 cursor-pointer"
              />
            </div>
          ) : (
            <BlockContent
              ref={(node) => {
                if (!node) return;
                listenToClickOutside(node, handleClickOutside);
                setLoaded(true);
              }}
              agent={props.agent}
              // Random progress between 0 and 100
              progress={100}
            />
          )}
        </Html>
      </Group>

      {props.connections &&
        loaded &&
        props.connections.map((connection) => {
          if (connection.from === props.id) {
            return (
              <Connection
                key={`connection-from-${connection.from}-to-${connection.to}`}
                connection={connection}
              />
            );
          }
        })}
    </>
  );
};
