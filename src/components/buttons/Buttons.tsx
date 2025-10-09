import React from "react";
import styles from "../../styles/componentStyles/Buttons.module.css";
type ButtonVariant = "text" | "contained" | "outlined";
type ButtonColor = "success" | "error" | "add" | "default";

type ButtonProps = {
  variant?: ButtonVariant;
  color?: ButtonColor;
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
  size?: "small" | "medium" | "large";
  fullWidth?: boolean;
  loading?: boolean;
  title?: string;
};

export default function Buttons({
  variant = "contained",
  color = "add",
  children,
  onClick,
  type = "button",
  className = "",
  disabled = false,
  size = "medium",
  fullWidth = false,
  loading = false,
  title,
}: ButtonProps) {
  const baseClasses = [
    styles.base,
    styles[variant],
    styles[`${variant}-${color}`],
    styles[size],
    fullWidth ? styles.fullWidth : "",
    disabled ? styles.disabled : "",
    loading ? styles.loading : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <button type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={baseClasses}
      title={title}
    >
      {loading && (
        <svg
          className={styles.spinner}
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className={styles.spinnerCircle}
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className={styles.spinnerPath}
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      <span className={loading ? styles.hidden : ""}>{children}</span>
    </button>
  );
}