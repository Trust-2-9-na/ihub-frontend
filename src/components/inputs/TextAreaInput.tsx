import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface TextAreaInputProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  rows?: number;
  maxLength?: number;
  minLength?: number;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

const TextAreaInput = forwardRef<HTMLTextAreaElement, TextAreaInputProps>(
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
    rows = 4,
    maxLength,
    minLength,
    resize = 'vertical',
  }, ref) => {
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const baseTextAreaClasses = [
      'input-field',
      'textarea-input',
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
          <textarea
            ref={ref}
            id={inputId}
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            minLength={minLength}
            className={baseTextAreaClasses}
          />

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-4 top-4">
              <AlertCircle size={18} className="input-status-icon-error input-status-icon-size" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-4 top-4">
              <CheckCircle size={18} className="input-status-icon-success input-status-icon-size" />
            </div>
          )}
        </div>

        {/* Character Count */}
        {maxLength && (
          <div className="textarea-character-count">
            <span className="textarea-character-count-label">Characters</span>
            <span className={`textarea-character-count-value ${
              value.length > maxLength * 0.9 ? 'textarea-character-count-warning' : 
              value.length > maxLength ? 'textarea-character-count-error' : 
              'textarea-character-count-default'
            }`}>
              {value.length}/{maxLength}
            </span>
          </div>
        )}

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

TextAreaInput.displayName = 'TextAreaInput';

export default TextAreaInput;
