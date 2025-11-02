import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react"; 
import { Buttons } from '../buttons/index';
import { TextInput, EmailInput, PasswordInput, TextAreaInput, SelectInput } from '../inputs';


type FormFieldProps = {
  label: string;
  name: string;
  type?: "text" | "password" | "email" | "tel" | "textarea" | "select";
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
  required?: boolean;
  error?: string;
  helperText?: string;
};

export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  options = [],
  required = false,
  error,
  helperText,
}: FormFieldProps) {
  const renderInput = () => {
    const commonProps = {
      label,
      name,
      value,
      onChange,
      placeholder,
      required,
      error,
      helperText,
    };

    switch (type) {
      case "email":
        return <EmailInput {...commonProps} />;
      case "password":
        return <PasswordInput {...commonProps} />;
      case "tel":
        return <TextInput {...commonProps} type="tel" />;
      case "textarea":
        return <TextAreaInput {...commonProps} rows={4} />;
      case "select":
        return <SelectInput {...commonProps} options={options} />;
      default:
        return <TextInput {...commonProps} />;
    }
  };

  return renderInput();
}
