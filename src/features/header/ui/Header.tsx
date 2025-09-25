import { getLeftRailElement } from "widgets";
import { Logo } from "./Logo";
import ChevronLeft from "shared/ui/svg/chevron-left.svg";
import { useRef } from "react";

export const Header = () => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="flex justify-between items-center py-2 ">
      <Logo />
      <div
        ref={ref}
        onClick={() => {
          const leftRailElement = getLeftRailElement();
          if (!leftRailElement) return;
          leftRailElement.classList.toggle("-translate-x-full");
          ref.current?.classList.toggle("translate-x-16");
          ref.current?.classList.toggle("rotate-180");
        }}
        className="translate-x-16 rotate-180 p-2 transition-transform duration-300 rounded-sm cursor-pointer"
      >
        <img src={ChevronLeft} width={20} height={20} alt="Chevron Left" />
      </div>
    </div>
  );
};
