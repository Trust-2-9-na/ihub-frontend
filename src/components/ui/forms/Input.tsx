import React from 'react';
import { TextInput, EmailInput, PasswordInput, NumberInput } from '../../inputs';

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: string | boolean;
  size?: 'small' | 'medium' | 'large';
  label?: string;
  name?: string;
  required?: boolean;
  helperText?: string;
}

export default function Input({
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled = false,
  className = '',
  error = false,
  size = 'medium',
  label,
  name,
  required,
  helperText,
  ...props
}: InputProps) {
  const errorMessage = typeof error === 'string' ? error : error ? 'Invalid input' : undefined;
  
  const commonProps = {
    value,
    onChange,
    placeholder,
    disabled,
    className,
    error: errorMessage,
    label,
    name: name || 'input',
    required,
    helperText,
    ...props
  };

  switch (type) {
    case 'email':
      return <EmailInput {...commonProps} />;
    case 'password':
      return <PasswordInput {...commonProps} />;
    case 'number':
      return <NumberInput {...commonProps} />;
    case 'tel':
      return <TextInput {...commonProps} type="tel" />;
    case 'url':
      return <TextInput {...commonProps} type="url" />;
    default:
      return <TextInput {...commonProps} />;
  }
}
