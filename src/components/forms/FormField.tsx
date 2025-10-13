import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react"; 
import { Buttons } from '../buttons/index';
import styles from "../../styles/componentStyles/Forms.module.css";

type FormFieldProps = {
  label: string;
  name: string;
  type?: "text" | "password" | "email" | "tel" | "textarea" | "select";
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  options?: { value: string; label: string }[];
  required?: boolean;
};

export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  options = [],
  required = false,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const togglePassword = () => setShowPassword((prev) => !prev);

  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${styles.input} ${styles.textarea}`}
          required={required}
        />
      ) : type === "select" ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={styles.input}
          required={required}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
            required={required}
          />

          {/* Password toggle button */}
          {type === "password" && (
            <button
              type="button"
              onClick={togglePassword}
              className={styles.toggleButton}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
