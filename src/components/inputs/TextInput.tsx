import React, { forwardRef } from 'react';
import BaseInput, { BaseInputProps } from './BaseInput';

export interface TextInputProps extends Omit<BaseInputProps, 'type'> {
  maxLength?: number;
  minLength?: number;
  pattern?: string;
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({
    value,
    onChange,
    onBlur,
    maxLength,
    minLength,
    pattern,
    ...props
  }, ref) => {
    return (
      <BaseInput
        ref={ref}
        type="text"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        maxLength={maxLength}
        minLength={minLength}
        pattern={pattern}
        {...props}
      />
    );
  }
);

TextInput.displayName = 'TextInput';

export default TextInput;
