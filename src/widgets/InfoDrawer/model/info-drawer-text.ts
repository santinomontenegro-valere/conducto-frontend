import {
  debounceChange,
  getEditor,
  getQuillId,
  setQuillContents,
  TextEditor,
} from "features/text";
import { useCallback, useEffect, useMemo } from "react";
import { useStorage } from "@liveblocks/react/suspense";
import type { IBlock } from "entities/block";
import type { IAgent } from "entities/agent";
import { usePermissions } from "features/permissions";

interface InfoDrawerTextProps {
  stageId: string;
  blockId: string | null;
}

export const INFO_DRAWER_TITLE_ID = "info-drawer-title";
export const INFO_DRAWER_DESCRIPTION_ID = "info-drawer-description";
export const INFO_DRAWER_TYPE_ID = "info-drawer-type";
export const INFO_DRAWER_MODEL_ID = "info-drawer-model";
export const INFO_DRAWER_INSTRUCTIONS_ID = "info-drawer-instructions";
export const INFO_DRAWER_ACTION_GROUPS_ID = "info-drawer-action-groups";
export const INFO_DRAWER_INPUT = "info-drawer-input";

export const useInfoDrawerText = (props: InfoDrawerTextProps) => {
  const blocks = useStorage((storage) => storage.blocks);
  const { isAdmin } = usePermissions();
  const selectedBlock = useMemo(() => {
    if (!blocks) return null;
    return (
      (blocks as IBlock[]).find((block) => block.id === props.blockId) || null
    );
  }, [blocks, props.blockId]);

  const initiateContent = useCallback(
    (id: string, placeholder: string) => {
      TextEditor({
        id: getQuillId(id),
        placeholder,
        readOnly: !isAdmin && id !== INFO_DRAWER_INPUT,
      });
    },
    [isAdmin]
  );

  useEffect(() => {
    initiateContent(INFO_DRAWER_TITLE_ID, "Name");
    initiateContent(INFO_DRAWER_DESCRIPTION_ID, "Description");
    initiateContent(INFO_DRAWER_TYPE_ID, "Type");
    initiateContent(INFO_DRAWER_MODEL_ID, "Model");
    initiateContent(INFO_DRAWER_INSTRUCTIONS_ID, "Instructions");
    initiateContent(INFO_DRAWER_INPUT, "Input");
  }, [initiateContent]);

  const setContent = useCallback(
    (id: string, key: keyof IAgent) => {
      const quill = getEditor(getQuillId(id));
      quill?.on("text-change", (_, __, source) => {
        if (source !== "user" || !selectedBlock || !selectedBlock.agent) return;
        const contents = quill.getContents();
        debounceChange({
          stageId: props.stageId,
          id: selectedBlock.id,
          agent: {
            ...selectedBlock.agent,
            [key]: JSON.stringify(contents),
          },
        });
      });
      if (selectedBlock && selectedBlock.agent?.[key]) {
        setQuillContents(id, selectedBlock.agent[key] as string);
      } else {
        setQuillContents(id, "\n");
      }
    },
    [props.stageId, selectedBlock]
  );

  useEffect(() => {
    setContent(INFO_DRAWER_TITLE_ID, "name");
    setContent(INFO_DRAWER_DESCRIPTION_ID, "description");
    setContent(INFO_DRAWER_TYPE_ID, "type");
    setContent(INFO_DRAWER_MODEL_ID, "foundationModel");
    setContent(INFO_DRAWER_INSTRUCTIONS_ID, "promptInstructions");
    return () => {
      const quill = getEditor(getQuillId(INFO_DRAWER_TITLE_ID));
      quill?.off("text-change");
    };
  }, [props.stageId, selectedBlock, setContent]);
};
