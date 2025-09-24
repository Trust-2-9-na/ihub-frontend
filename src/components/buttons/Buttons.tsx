import React from "react";
import styles from "../../styles/componentStyles/Buttons.module.css";

type ButtonProps = {
  variant?: "primary" | "secondary" | "cancle";
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
};

export default function Buttons({
  variant = "primary",
  children,
  onClick,
  type = "button",
  className = "",
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`${styles.base} ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}