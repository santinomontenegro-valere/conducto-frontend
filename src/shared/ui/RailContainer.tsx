import { forwardRef } from "react";
import { cn } from "shared/utils";

export const RailContainer = forwardRef<
  HTMLDivElement,
  React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
>((props, ref) => {
  return (
    <div
      {...props}
      ref={ref}
      className={cn(
        "w-64 h-full border-r text-white flex flex-col gap-2",
        props.className
      )}
    >
      {props.children}
    </div>
  );
});
