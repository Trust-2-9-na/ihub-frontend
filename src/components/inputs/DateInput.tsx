import React, { forwardRef } from 'react';
import { Calendar, AlertCircle, CheckCircle } from 'lucide-react';

export interface DateInputProps {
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
  min?: string;
  max?: string;
  size?: 'sm' | 'md' | 'lg';
  showCalendarIcon?: boolean;
  format?: 'date' | 'datetime-local' | 'time' | 'month' | 'week';
}

const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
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
    min,
    max,
    size = 'md',
    showCalendarIcon = true,
    format = 'date',
  }, ref) => {
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'px-2 py-1 text-sm',
      md: 'px-3 py-2 text-sm',
      lg: 'px-4 py-3 text-base'
    };

    const iconSizes = {
      sm: 14,
      md: 16,
      lg: 18
    };

    const baseInputClasses = [
      'w-full border rounded-lg bg-background-primary text-text-primary',
      'placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500',
      'focus:border-transparent transition-all duration-200',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-background-tertiary',
      hasError ? 'border-error focus:ring-error' : '',
      hasSuccess ? 'border-success focus:ring-success' : '',
      !hasError && !hasSuccess ? 'border-border-primary' : '',
      sizeClasses[size],
      showCalendarIcon ? 'pr-10' : '',
      className
    ].filter(Boolean).join(' ');

    const getPlaceholder = () => {
      if (placeholder) return placeholder;
      
      switch (format) {
        case 'date':
          return 'YYYY-MM-DD';
        case 'datetime-local':
          return 'YYYY-MM-DDTHH:MM';
        case 'time':
          return 'HH:MM';
        case 'month':
          return 'YYYY-MM';
        case 'week':
          return 'YYYY-W##';
        default:
          return 'Select date';
      }
    };

    return (
      <div className="space-y-2">
        {label && (
          <label 
            htmlFor={inputId} 
            className="block text-sm font-medium text-text-primary"
          >
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={format}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={getPlaceholder()}
            required={required}
            disabled={disabled}
            min={min}
            max={max}
            className={baseInputClasses}
          />

          {/* Calendar Icon */}
          {showCalendarIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <Calendar size={iconSizes[size]} className="text-text-tertiary" />
            </div>
          )}

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
              <AlertCircle size={16} className="text-error" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
              <CheckCircle size={16} className="text-success" />
            </div>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="text-sm">
            {error && (
              <div className="flex items-center space-x-1 text-error">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
            {success && !error && (
              <div className="flex items-center space-x-1 text-success">
                <CheckCircle size={14} />
                <span>{success}</span>
              </div>
            )}
            {helperText && !error && !success && (
              <div className="text-text-tertiary">
                {helperText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

DateInput.displayName = 'DateInput';

export default DateInput;
