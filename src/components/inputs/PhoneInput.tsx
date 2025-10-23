import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Phone, AlertCircle, ChevronDown } from 'lucide-react';
import { COUNTRY_CODES } from '../../data-providers/countryCodes';

export interface PhoneInputProps {
  label?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  countryCode?: string;
  showCountryCode?: boolean;
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
  allowCountrySelection?: boolean;
}

// Country codes imported from data provider
const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder = "Enter phone number",
  required = false,
  disabled = false,
  error,
  helperText,
  className = "",
  countryCode = "+1",
  showCountryCode = true,
  validateOnBlur = true,
  validateOnChange = false,
  allowCountrySelection = false,
}) => {
  const [validationError, setValidationError] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(() => 
    COUNTRY_CODES.find(country => country.code === countryCode) || COUNTRY_CODES[0]
  );
  const dropdownRef = useRef<HTMLDivElement>(null);




  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);






  // Phone number validation regex patterns
  const phonePatterns = {
    // US/Canada: +1 (XXX) XXX-XXXX or XXX-XXX-XXXX
    'US': /^(\+1\s?)?(\([0-9]{3}\)|[0-9]{3})[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/,
    // International: +XX XXXXXXXXXX
    'INTERNATIONAL': /^\+[1-9]\d{1,14}$/,
    // General: Various formats
    'GENERAL': /^[\+]?[1-9][\d]{0,15}$/
  };





  const validatePhoneNumber = useCallback((phone: string): string => {
    if (!phone.trim()) {
      return required ? "Phone number is required" : "";
    }

    // Use the selected country's pattern for validation
    if (selectedCountry && selectedCountry.pattern) {
      if (!selectedCountry.pattern.test(phone)) {
        return `Please enter a valid ${selectedCountry.country} phone number`;
      }
    } else {
      // Fallback to general validation
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    
    // Check if it starts with + (international format)
    if (cleanPhone.startsWith('+')) {
      if (!phonePatterns.INTERNATIONAL.test(cleanPhone)) {
        return "Please enter a valid international phone number (e.g., +1234567890)";
      }
    } else {
      // Check US/Canada format
      if (!phonePatterns.US.test(phone)) {
        return "Please enter a valid phone number (e.g., (123) 456-7890 or 123-456-7890)";
      }
    }

    // Check minimum length
    if (cleanPhone.length < 10) {
      return "Phone number must be at least 10 digits";
    }

    // Check maximum length
    if (cleanPhone.length > 15) {
      return "Phone number cannot exceed 15 digits";
      }
    }

    return "";
  }, [required, selectedCountry]);






  const handleCountryChange = useCallback((country: typeof COUNTRY_CODES[0]) => {
    setSelectedCountry(country);
    setIsDropdownOpen(false);
    
    // Clear the current value when country changes
    onChange('');
  }, [onChange]);




  const handleChange = useCallback((newValue: string) => {
    // Format the phone number as user types
    let formattedValue = newValue;
    
    // Remove all non-digit characters except +
    const digitsOnly = newValue.replace(/[^\d+]/g, '');
    
    // If it starts with +, keep it as international format
    if (digitsOnly.startsWith('+')) {
      // Format as +X XXX XXX XXXX
      const withoutPlus = digitsOnly.slice(1);
      if (withoutPlus.length <= 3) {
        formattedValue = `+${withoutPlus}`;
      } else if (withoutPlus.length <= 6) {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3)}`;
      } else if (withoutPlus.length <= 10) {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3, 6)} ${withoutPlus.slice(6)}`;
      } else {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3, 6)} ${withoutPlus.slice(6, 10)}`;
      }
    } else {
      // Format based on selected country or default US format
      if (selectedCountry.code === '+1') {
        // US format: (XXX) XXX-XXXX
      if (digitsOnly.length === 0) {
        formattedValue = '';
      } else if (digitsOnly.length <= 3) {
        formattedValue = `(${digitsOnly}`;
      } else if (digitsOnly.length <= 6) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
      } else if (digitsOnly.length <= 10) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
      } else {
        // Truncate to 10 digits for US format
        const truncated = digitsOnly.slice(0, 10);
        formattedValue = `(${truncated.slice(0, 3)}) ${truncated.slice(3, 6)}-${truncated.slice(6)}`;
        }
      } else {
        // For other countries, add the country code prefix
        const maxLength = selectedCountry.code === '+86' ? 11 : 10; // China has 11 digits
        const truncated = digitsOnly.slice(0, maxLength);
        formattedValue = `${selectedCountry.code} ${truncated}`;
      }
    }

    onChange(formattedValue);

    // Validate on change if enabled
    if (validateOnChange) {
      const error = validatePhoneNumber(formattedValue);
      setValidationError(error);
    }
  }, [onChange, validatePhoneNumber, validateOnChange, selectedCountry]);




  const handleBlur = useCallback(() => {
    setIsFocused(false);
    
    if (validateOnBlur) {
      const error = validatePhoneNumber(value);
      setValidationError(error);
    }
  }, [value, validatePhoneNumber, validateOnBlur]);





  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setValidationError("");
  }, []);




  const displayError = error || validationError;
  const hasError = Boolean(displayError);
  const inputId = name || 'phone-input';




  return (
    <div className={`space-y-2 ${className}`}>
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
        {showCountryCode && (
          <div className="absolute inset-y-0 left-0 flex items-center z-10">
            {allowCountrySelection ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  disabled={disabled}
                  className="flex items-center space-x-1 px-3 py-2 text-text-secondary hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-l-lg border-r border-border-primary bg-background-secondary"
                >
                  <span className="text-lg">{selectedCountry.flag}</span>
                  <span className="text-sm font-medium">{selectedCountry.code}</span>
                  <ChevronDown size={14} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-64 max-h-60 overflow-y-auto bg-background-primary border border-border-primary rounded-lg shadow-lg z-50">
                    {COUNTRY_CODES.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => handleCountryChange(country)}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-left hover:bg-background-secondary focus:bg-background-secondary focus:outline-none"
                      >
                        <span className="text-lg">{country.flag}</span>
                        <span className="text-sm font-medium text-text-primary">{country.code}</span>
                        <span className="text-sm text-text-secondary truncate">{country.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="pl-4 flex items-center pointer-events-none">
                <span className="text-text-secondary text-sm font-semibold bg-background-tertiary/30 px-2 py-1 rounded-md">
                  {selectedCountry.code}
                </span>
              </div>
            )}
          </div>
        )}
        
        <input
          id={inputId}
          type="tel"
          name={name}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            w-full px-4 py-3 border-2 rounded-xl bg-background-primary text-text-primary
            placeholder-text-tertiary placeholder:font-normal
            focus:outline-none focus:ring-2 focus:ring-opacity-20 focus:border-transparent
            transition-all duration-300 ease-in-out
            disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-background-tertiary
            hover:border-opacity-80 hover:shadow-sm
            text-sm font-medium
            ${showCountryCode ? (allowCountrySelection ? 'pl-28' : 'pl-20') : 'pl-4'}
            pr-12
            ${hasError 
              ? 'border-error focus:ring-error' 
              : isFocused 
                ? 'border-primary-500 focus:ring-primary-500' 
                : 'border-border-primary'
            }
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        />
        
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
          <Phone 
            size={18} 
            className={`${hasError ? 'text-error' : 'text-text-tertiary'} transition-colors duration-200`} 
          />
        </div>
      </div>
      
      {hasError && (
        <div className="flex items-start space-x-2 text-error bg-error/5 px-3 py-2 rounded-lg border border-error/20 mt-2">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span className="text-sm font-medium" id={`${inputId}-error`}>{displayError}</span>
        </div>
      )}
      
      {helperText && !hasError && (
        <div className="text-sm text-text-tertiary bg-background-tertiary/30 px-3 py-2 rounded-lg mt-2" id={`${inputId}-helper`}>
          {helperText}
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
