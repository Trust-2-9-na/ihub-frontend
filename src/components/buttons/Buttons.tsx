import React from "react";

type ButtonVariant = "text" | "contained" | "outlined" | "filled";
type ButtonColor = "success" | "error" | "add" | "default" | "primary" | "secondary" | "warning" | "info";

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
  style?: React.CSSProperties;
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
  style,
}: ButtonProps) {
  // Base classes
  const baseClasses = [
    "relative inline-flex font-semibold text-sm rounded-lg outline-none cursor-pointer transition-all duration-200 transform translate-y-0 overflow-hidden",
    variant !== "filled" && variant !== "outlined" ? "border-none" : "",
    "focus:outline-none focus:scale-105",
    "active:translate-y-px",
    "disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none",
    "hover:before:left-full before:absolute before:top-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-all before:duration-500",
    fullWidth ? "w-full" : "",
    className,
  ].filter(Boolean).join(" ");

  // Size classes
  const sizeClasses = {
    small: "px-3 py-1.5 text-xs min-h-8",
    medium: "px-4 py-2 text-sm min-h-10",
    large: "px-6 py-3 text-base min-h-12",
  };

  // Color classes for different variants
  const getColorClasses = () => {
    const colorMap = {
      success: {
        text: "text-success hover:bg-success/10",
        contained: "bg-success text-white hover:bg-success/90 hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-success text-success hover:bg-success hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-success hover:bg-success hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      error: {
        text: "text-error hover:bg-error/10",
        contained: "bg-error text-white hover:bg-error/90 hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-error text-error hover:bg-error hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-error hover:bg-error hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      add: {
        text: "text-primary-700 hover:bg-primary-50",
        contained: "bg-primary-700 text-white hover:bg-[#081d82] hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-primary-700 text-primary-700 hover:bg-primary-700 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-primary-700 hover:bg-primary-700 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      primary: {
        text: "text-primary-700 hover:bg-primary-50",
        contained: "bg-primary-700 text-white hover:bg-[#081d82] hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-primary-700 text-primary-700 hover:bg-primary-700 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-primary-700 hover:bg-primary-700 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      secondary: {
        text: "text-secondary-400 hover:bg-secondary-50",
        contained: "bg-secondary-400 text-white hover:bg-secondary-500 hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-secondary-400 text-secondary-400 hover:bg-secondary-400 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-secondary-400 hover:bg-secondary-400 hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      warning: {
        text: "text-warning hover:bg-warning/10",
        contained: "bg-warning text-white hover:bg-warning/90 hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-warning text-warning hover:bg-warning hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-warning hover:bg-warning hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      info: {
        text: "text-[#1a3aff] hover:bg-info/10",
        contained: "bg-[#1a3aff] text-white hover:bg-[#2d4afc] hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-[#1a3aff] text-[#1a3aff] hover:bg-[#1a3aff] hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
        filled: "text-[#1a3aff] hover:bg-[#1a3aff] hover:text-white hover:-translate-y-0.5 hover:shadow-lg",
      },
      default: {
        text: "text-text-secondary hover:bg-background-tertiary",
        contained: "bg-background-tertiary text-text-primary hover:bg-background-tertiary/90 hover:-translate-y-0.5 hover:shadow-lg",
        outlined: "border-2 border-text-secondary text-text-secondary hover:bg-background-tertiary hover:text-text-primary hover:-translate-y-0.5 hover:shadow-lg",
        filled:"text-text-secondary hover:bg-background-tertiary hover:text-text-primary hover:-translate-y-0.5 hover:shadow-lg",
      },
    };

    return colorMap[color] || colorMap.default;
  };

  const colorClasses = getColorClasses();
  const variantClasses = colorClasses[variant];

  const finalClasses = [
    baseClasses,
    sizeClasses[size],
    variantClasses,
    loading ? "cursor-not-allowed" : "",
  ].filter(Boolean).join(" ");

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${finalClasses} flex items-center justify-center gap-2`}
      title={title}
      style={{ ...style, gap: '8px' }}
    >
      {loading && (
        <svg
          className="w-4 h-4 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
