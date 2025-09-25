import { useSpacesMutation } from "features/spaces-mutation";
import { useSpaces, SpaceType } from "entities/space";
import { forwardRef } from "react";
import { Plus } from "lucide-react";

export const NewFileContainer = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, ...props }, ref) => {
  return (
    <div
      {...props}
      ref={ref}
      className="w-fit h-fit py-1 pl-2 pr-3 flex items-center rounded-4xl bg-gray-600 border border-gray-400 text-xs cursor-pointer hover:bg-gray-400 transition-colors"
    >
      {children}
    </div>
  );
});

interface NewFileProps {
  type: SpaceType;
}

export const NewFile = (props: NewFileProps) => {
  const { createSpace } = useSpacesMutation();
  const { spaces } = useSpaces();
  return (
    <NewFileContainer
      onClick={() => {
        createSpace(`File ${spaces.length + 1}`, props.type);
      }}
    >
      <Plus size={16} className="mr-1 text-white" />
      New file
    </NewFileContainer>
  );
};

export const TopBar = () => {
  return (
    <div className="h-12 border-b border-gray-400 flex items-center justify-between px-4 text-white text-sm">
      Recents
      <div className="flex items-center gap-2">
        <NewFile type={SpaceType.WORKFLOW} />
      </div>
    </div>
  );
};
