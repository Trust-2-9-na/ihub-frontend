import React from 'react';

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  helpText?: string;
  className?: string;
}

export default function FormField({
  label,
  children,
  error,
  required = false,
  helpText,
  className = ''
}: FormFieldProps) {
  return (
    <div className={`mb-4 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        {children}
      </div>
      
      {error && (
        <div className="mt-1 text-sm text-red-600">
          {error}
        </div>
      )}
      
      {helpText && !error && (
        <div className="mt-1 text-sm text-gray-500">
          {helpText}
        </div>
      )}
    </div>
  );
}
