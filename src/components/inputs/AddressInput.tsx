import React, { forwardRef } from 'react';
import TextInput from './TextInput';

export interface AddressData {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface AddressInputProps {
  label?: string;
  name: string;
  value: AddressData;
  onChange: (address: AddressData) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  success?: string;
  helperText?: string;
  className?: string;
  id?: string;
  showCountry?: boolean;
  countries?: { value: string; label: string }[];
}

const AddressInput = forwardRef<HTMLDivElement, AddressInputProps>(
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
    showCountry = true,
    countries = [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
      { value: 'GB', label: 'United Kingdom' },
      { value: 'AU', label: 'Australia' },
      { value: 'DE', label: 'Germany' },
      { value: 'FR', label: 'France' },
      { value: 'ES', label: 'Spain' },
      { value: 'IT', label: 'Italy' },
      { value: 'NL', label: 'Netherlands' },
      { value: 'SE', label: 'Sweden' },
    ],
  }, ref) => {
    const handleFieldChange = (field: keyof AddressData) => (newValue: string) => {
      onChange({
        ...value,
        [field]: newValue
      });
    };

    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    return (
      <div ref={ref} className={`space-y-4 ${className}`}>
        {label && (
          <div className="space-y-1">
            <label className="block text-sm font-medium text-text-primary">
              {label}
              {required && <span className="text-error ml-1">*</span>}
            </label>
          </div>
        )}

        <div className="space-y-4">
          {/* Street Address */}
          <TextInput
            label="Street Address"
            name={`${name}.street`}
            value={value.street || ''}
            onChange={handleFieldChange('street')}
            onBlur={onBlur}
            placeholder="123 Main Street"
            required={required}
            disabled={disabled}
            error={hasError ? error : undefined}
          />

          {/* City and State Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="City"
              name={`${name}.city`}
              value={value.city || ''}
              onChange={handleFieldChange('city')}
              placeholder="New York"
              required={required}
              disabled={disabled}
            />

            <TextInput
              label="State/Province"
              name={`${name}.state`}
              value={value.state || ''}
              onChange={handleFieldChange('state')}
              placeholder="NY"
              required={required}
              disabled={disabled}
            />
          </div>

          {/* ZIP Code and Country Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="ZIP/Postal Code"
              name={`${name}.zipCode`}
              value={value.zipCode || ''}
              onChange={handleFieldChange('zipCode')}
              placeholder="10001"
              required={required}
              disabled={disabled}
            />

            {showCountry && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-primary">
                  Country
                  {required && <span className="text-error ml-1">*</span>}
                </label>
                <select
                  name={`${name}.country`}
                  value={value.country || ''}
                  onChange={(e) => handleFieldChange('country')(e.target.value)}
                  disabled={disabled}
                  className={`w-full px-3 py-2 border rounded-lg bg-background-primary text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                    hasError ? 'border-error focus:ring-error' : 
                    hasSuccess ? 'border-success focus:ring-success' : 'border-border-primary'
                  }`}
                >
                  <option value="">Select Country</option>
                  {countries.map((country) => (
                    <option key={country.value} value={country.value}>
                      {country.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Helper Text, Error, or Success Message */}
        {(helperText || success) && !hasError && (
          <div className="text-sm">
            {success && (
              <div className="text-success">
                {success}
              </div>
            )}
            {helperText && !success && (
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

AddressInput.displayName = 'AddressInput';

export default AddressInput;
