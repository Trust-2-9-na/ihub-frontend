import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface BaseInputProps {
  label?: string;
  name: string;
  value: string | number | boolean;
  onChange: (value: any) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
}

export interface InputFieldProps extends BaseInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  autoComplete?: string;
  pattern?: string;
  min?: number;
  max?: number;
  step?: number;
  maxLength?: number;
  minLength?: number;
}

const BaseInput = forwardRef<HTMLInputElement, InputFieldProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    placeholder,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    type = 'text',
    autoComplete,
    pattern,
    min,
    max,
    step,
    maxLength,
    minLength,
    ...props
  }, ref) => {
    const inputId = id || name;
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    const baseInputClasses = [
      'input-field',
      hasError ? 'input-field-error' : '',
      hasSuccess ? 'input-field-success' : '',
      !hasError && !hasSuccess ? 'input-field-default' : '',
      className
    ].filter(Boolean).join(' ');

    return (
      <div className="input-container">
        {label && (
          <label 
            htmlFor={inputId} 
            className="input-label"
          >
            {label}
            {required && <span className="input-label-required">*</span>}
          </label>
        )}

        <div className="input-wrapper">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            value={value as string | number | readonly string[] | undefined}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
            pattern={pattern}
            min={min}
            max={max}
            step={step}
            maxLength={maxLength}
            minLength={minLength}
            className={baseInputClasses}
            {...props}
          />

          {/* Status Icons */}
          {hasError && (
            <div className="input-status-icon">
              <AlertCircle size={18} className="input-status-icon-error input-status-icon-size" />
            </div>
          )}
          {hasSuccess && (
            <div className="input-status-icon">
              <CheckCircle size={18} className="input-status-icon-success input-status-icon-size" />
            </div>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="input-message-container">
            {error && (
              <div className="input-error-message">
                <AlertCircle size={16} className="input-error-icon" />
                <span className="input-error-text">{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="input-success-message">
                <CheckCircle size={16} className="input-success-icon" />
                <span className="input-success-text">{success}</span>
              </div>
            )}
            {helperText && !error && !success && (
              <div className="input-helper-text">
                {helperText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

BaseInput.displayName = 'BaseInput';

export default BaseInput;
