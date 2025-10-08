import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react"; 
import { Buttons } from "../buttons";
import styles from "../../styles/componentStyles/Forms.module.css";

type FormFieldProps = {
  label: string;
  name: string;
  type?: "text" | "password" | "email" | "tel" | "textarea";
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};

export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const togglePassword = () => setShowPassword((prev) => !prev);

  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
      </label>

      {type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${styles.input} ${styles.textarea}`}
        />
      ) : (
        <div className={styles.inputWrapper}>
          <input
            id={name}
            name={name}
            type={type === "password" ? (showPassword ? "text" : "password") : type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={styles.input}
            pattern={type === "tel" ? "[0-9]{10,15}" : undefined}
          />

          {/* Password toggle button */}
          {type === "password" && (
            <Buttons
              type="button"
              variant="text"
              color="default"
              size="small"
              onClick={togglePassword}
              className="!p-1 !min-h-auto"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Buttons>
          )}
        </div>
      )}
    </div>
  );
}
