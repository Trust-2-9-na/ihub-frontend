import React from "react";
import { Menu } from "lucide-react";


import { Buttons } from '../buttons/index';
interface SidebarToggleProps {
  onClick: () => void;
  isVisible: boolean;
  className?: string;
}

export default function SidebarToggle({ onClick, isVisible, className }: SidebarToggleProps) {
  if (!isVisible) return null;

  return (
    <Buttons className={className || ""}
      onClick={onClick}
      aria-label="Open sidebar"
    >
      <Menu size={20} />
    </Buttons>
  );
}
