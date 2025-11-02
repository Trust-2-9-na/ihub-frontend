import React, { useState, forwardRef } from 'react';
import { Star } from 'lucide-react';

export interface RatingInputProps {
  label?: string;
  name: string;
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  showLabels?: boolean;
  labels?: string[];
  allowHalf?: boolean;
}

const RatingInput = forwardRef<HTMLDivElement, RatingInputProps>(
  ({
    label,
    name,
    value,
    onChange,
    onBlur,
    required = false,
    disabled = false,
    error,
    success,
    helperText,
    className = '',
    id,
    maxRating = 5,
    size = 'md',
    variant = 'default',
    showLabels = false,
    labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'],
    allowHalf = false,
  }, ref) => {
    const [hoverRating, setHoverRating] = useState<number | null>(null);
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;
    const inputId = id || name;

    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-6 h-6',
      lg: 'w-8 h-8'
    };

    const getVariantColor = () => {
      if (hasError) return 'text-error';
      if (hasSuccess) return 'text-success';
      
      switch (variant) {
        case 'primary':
          return 'text-primary-500';
        case 'success':
          return 'text-success';
        case 'warning':
          return 'text-warning';
        case 'error':
          return 'text-error';
        default:
          return 'text-warning';
      }
    };

    const getEmptyColor = () => {
      return 'text-background-tertiary';
    };

    const handleStarClick = (rating: number) => {
      if (disabled) return;
      onChange(rating);
    };

    const handleStarHover = (rating: number | null) => {
      if (disabled) return;
      setHoverRating(rating);
    };

    const handleMouseLeave = () => {
      if (disabled) return;
      setHoverRating(null);
    };

    const getDisplayRating = () => {
      return hoverRating !== null ? hoverRating : value;
    };

    const renderStar = (index: number) => {
      const rating = getDisplayRating();
      const isFilled = index < rating;
      const isHalf = allowHalf && index === Math.floor(rating) && rating % 1 !== 0;
      
      return (
        <button
          key={index}
          type="button"
          onClick={() => handleStarClick(index + 1)}
          onMouseEnter={() => handleStarHover(index + 1)}
          onMouseLeave={handleMouseLeave}
          disabled={disabled}
          className={`transition-colors duration-150 ${
            disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-110'
          } ${sizeClasses[size]}`}
          aria-label={`Rate ${index + 1} out of ${maxRating}`}
        >
          <Star
            size={size === 'sm' ? 16 : size === 'lg' ? 32 : 24}
            className={`${
              isFilled || isHalf ? getVariantColor() : getEmptyColor()
            } transition-colors duration-150`}
            fill={isFilled || isHalf ? 'currentColor' : 'none'}
          />
        </button>
      );
    };

    return (
      <div ref={ref} className={`space-y-2 ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-text-primary">
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div className="flex items-center space-x-1">
          {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
          
          {showLabels && value > 0 && (
            <span className={`ml-3 text-sm font-medium ${getVariantColor()}`}>
              {labels[Math.min(value - 1, labels.length - 1)]}
            </span>
          )}
        </div>

        {/* Rating Value Display */}
        <div className="text-sm text-text-secondary">
          {value > 0 && (
            <span>
              {value} out of {maxRating} star{maxRating !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || error || success) && (
          <div className="text-sm">
            {error && (
              <div className="text-error">
                {error}
              </div>
            )}
            {success && !error && (
              <div className="text-success">
                {success}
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

RatingInput.displayName = 'RatingInput';

export default RatingInput;
