import React, { useState, forwardRef } from 'react';
import { Minus, Plus, AlertCircle, CheckCircle } from 'lucide-react';

export interface NumberInputProps {
  label?: string;
  name: string;
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  showControls?: boolean;
  size?: 'sm' | 'md' | 'lg';
  allowNegative?: boolean;
  allowDecimal?: boolean;
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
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
    step = 1,
    precision = 0,
    showControls = true,
    size = 'md',
    allowNegative = true,
    allowDecimal = true,
  }, ref) => {
    const [internalError, setInternalError] = useState<string>('');
    const hasError = !!error || !!internalError;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'px-2 py-1 text-sm',
      md: 'px-3 py-2 text-sm',
      lg: 'px-4 py-3 text-base'
    };

    const controlSizeClasses = {
      sm: 'w-6 h-6',
      md: 'w-8 h-8',
      lg: 'w-10 h-10'
    };

    const validateValue = (newValue: number): string => {
      if (isNaN(newValue)) {
        return 'Please enter a valid number';
      }

      if (min !== undefined && newValue < min) {
        return `Value must be at least ${min}`;
      }

      if (max !== undefined && newValue > max) {
        return `Value must be at most ${max}`;
      }

      if (!allowNegative && newValue < 0) {
        return 'Negative values are not allowed';
      }

      if (!allowDecimal && newValue % 1 !== 0) {
        return 'Decimal values are not allowed';
      }

      return '';
    };

    const handleChange = (newValue: number) => {
      const error = validateValue(newValue);
      setInternalError(error);
      onChange(newValue);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      if (inputValue === '') {
        onChange(0);
        setInternalError('');
        return;
      }

      const numValue = parseFloat(inputValue);
      handleChange(numValue);
    };

    const handleIncrement = () => {
      if (disabled) return;
      const newValue = value + step;
      if (max === undefined || newValue <= max) {
        const roundedValue = precision > 0 ? 
          Math.round(newValue * Math.pow(10, precision)) / Math.pow(10, precision) : 
          Math.round(newValue);
        handleChange(roundedValue);
      }
    };

    const handleDecrement = () => {
      if (disabled) return;
      const newValue = value - step;
      if (min === undefined || newValue >= min) {
        const roundedValue = precision > 0 ? 
          Math.round(newValue * Math.pow(10, precision)) / Math.pow(10, precision) : 
          Math.round(newValue);
        handleChange(roundedValue);
      }
    };

    const baseInputClasses = [
      'w-full border-2 rounded-xl bg-background-primary text-text-primary',
      'placeholder-text-tertiary placeholder:font-normal',
      'focus:outline-none focus:ring-4 focus:ring-opacity-20 focus:border-transparent',
      'transition-all duration-300 ease-in-out',
      'disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-background-tertiary',
      'hover:border-opacity-80 hover:shadow-sm',
      'font-medium',
      hasError ? 'border-error focus:ring-error' : '',
      hasSuccess ? 'border-success focus:ring-success' : '',
      !hasError && !hasSuccess ? 'border-border-primary focus:ring-primary-500' : '',
      sizeClasses[size],
      showControls ? 'pr-24' : '',
      className
    ].filter(Boolean).join(' ');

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
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="number"
            value={value}
            onChange={handleInputChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            className={baseInputClasses}
          />

          {/* Number Controls */}
          {showControls && (
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col space-y-1">
              <button
                type="button"
                onClick={handleIncrement}
                disabled={disabled || (max !== undefined && value >= max)}
                className={`${controlSizeClasses[size]} flex items-center justify-center text-text-tertiary hover:text-primary-500 hover:bg-primary-50 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-text-tertiary disabled:hover:bg-transparent`}
                aria-label="Increment"
              >
                <Plus size={size === 'sm' ? 12 : size === 'lg' ? 16 : 14} />
              </button>
              <button
                type="button"
                onClick={handleDecrement}
                disabled={disabled || (min !== undefined && value <= min)}
                className={`${controlSizeClasses[size]} flex items-center justify-center text-text-tertiary hover:text-primary-500 hover:bg-primary-50 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-text-tertiary disabled:hover:bg-transparent`}
                aria-label="Decrement"
              >
                <Minus size={size === 'sm' ? 12 : size === 'lg' ? 16 : 14} />
              </button>
            </div>
          )}

          {/* Status Icons */}
          {hasError && (
            <div className="absolute right-20 top-1/2 transform -translate-y-1/2">
              <AlertCircle size={18} className="text-error animate-pulse" />
            </div>
          )}
          {hasSuccess && (
            <div className="absolute right-20 top-1/2 transform -translate-y-1/2">
              <CheckCircle size={18} className="text-success" />
            </div>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || internalError || success) && (
          <div className="mt-2">
            {(error || internalError) && (
              <div className="flex items-start space-x-2 text-error bg-error/5 px-3 py-2 rounded-lg border border-error/20">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{error || internalError}</span>
              </div>
            )}
            {success && !error && !internalError && (
              <div className="flex items-start space-x-2 text-success bg-success/5 px-3 py-2 rounded-lg border border-success/20">
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{success}</span>
              </div>
            )}
            {helperText && !error && !internalError && !success && (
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

NumberInput.displayName = 'NumberInput';

export default NumberInput;
