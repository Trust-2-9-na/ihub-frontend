import React from "react";
import { Menu } from "lucide-react";
import styles from "../../styles/componentStyles/SidebarToggle.module.css";

import { Buttons } from '../buttons/index';
interface SidebarToggleProps {
  onClick: () => void;
  isVisible: boolean;
}

export default function SidebarToggle({ onClick, isVisible }: SidebarToggleProps) {
  if (!isVisible) return null;

  return (
    <Buttons className={styles.toggleButton}
      onClick={onClick}
      aria-label="Open sidebar"
    >
      <Menu size={20} />
    </Buttons>
  );
}
