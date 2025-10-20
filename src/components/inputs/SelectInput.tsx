import React, { forwardRef } from 'react';
import { ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectInputProps {
  label?: string;
  name: string;
  value: string | number;
  onChange: (value: string | number) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  options: SelectOption[];
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    placeholder = 'Select an option',
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    options,
    multiple = false,
    searchable = false,
    clearable = false,
    size = 'md',
  }, ref) => {
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'input-field-sm',
      md: 'input-field-md',
      lg: 'input-field-lg'
    };

    const baseSelectClasses = [
      'input-field',
      'appearance-none cursor-pointer',
      hasError ? 'input-field-error' : '',
      hasSuccess ? 'input-field-success' : '',
      !hasError && !hasSuccess ? 'input-field-default' : '',
      sizeClasses[size],
      className
    ].filter(Boolean).join(' ');

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (multiple) {
        const selectedValues = Array.from(e.target.selectedOptions, option => option.value);
        onChange(selectedValues as any);
      } else {
        onChange(e.target.value);
      }
    };

    const handleClear = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onChange('');
    };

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
          <select
            ref={ref}
            id={inputId}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={onBlur}
            required={required}
            disabled={disabled}
            multiple={multiple}
            className={baseSelectClasses}
          >
            {!multiple && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>

          {/* Custom Dropdown Arrow */}
          <div className="select-input-arrow">
            <ChevronDown size={18} className="select-input-arrow-icon select-input-arrow-size" />
          </div>

          {/* Clear Button */}
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="select-input-clear"
              aria-label="Clear selection"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="select-input-clear-size">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}

          {/* Status Icons */}
          {hasError && (
            <div className="input-status-icon-with-controls">
              <AlertCircle size={18} className="input-status-icon-error input-status-icon-size" />
            </div>
          )}
          {hasSuccess && (
            <div className="input-status-icon-with-controls">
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

SelectInput.displayName = 'SelectInput';

export default SelectInput;
