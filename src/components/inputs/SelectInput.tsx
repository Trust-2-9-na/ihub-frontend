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
      sm: 'px-2 py-1 text-sm',
      md: 'px-3 py-2 text-sm',
      lg: 'px-4 py-3 text-base'
    };

    const baseSelectClasses = [
      'w-full border-2 rounded-xl bg-background-primary text-text-primary',
      'focus:outline-none focus:ring-4 focus:ring-opacity-20 focus:border-transparent',
      'transition-all duration-300 ease-in-out appearance-none cursor-pointer',
      'disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-background-tertiary',
      'hover:border-opacity-80 hover:shadow-sm',
      'font-medium',
      hasError ? 'border-error focus:ring-error' : '',
      hasSuccess ? 'border-success focus:ring-success' : '',
      !hasError && !hasSuccess ? 'border-border-primary focus:ring-primary-500' : '',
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
      <div className="space-y-2">
        {label && (
          <label 
            htmlFor={inputId} 
            className="block text-sm font-semibold text-text-primary mb-2 transition-colors duration-200"
          >
            {label}
            {required && <span className="text-error ml-1 font-bold">*</span>}
          </label>
        )}

        <div className="relative">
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
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <ChevronDown size={18} className="text-text-tertiary transition-transform duration-200" />
          </div>

          {/* Clear Button */}
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-10 top-1/2 transform -translate-y-1/2 text-text-tertiary hover:text-primary-500 hover:bg-primary-50 rounded-md p-1 transition-all duration-200"
              aria-label="Clear selection"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
              <AlertCircle size={18} className="text-error animate-pulse" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
              <CheckCircle size={18} className="text-success" />
            </div>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="mt-2">
            {error && (
              <div className="flex items-start space-x-2 text-error bg-error/5 px-3 py-2 rounded-lg border border-error/20">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="flex items-start space-x-2 text-success bg-success/5 px-3 py-2 rounded-lg border border-success/20">
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{success}</span>
              </div>
            )}
            {helperText && !error && !success && (
              <div className="text-sm text-text-tertiary bg-background-tertiary/30 px-3 py-2 rounded-lg">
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
