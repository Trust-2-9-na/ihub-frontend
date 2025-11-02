// Base Input Component
export { default as BaseInput } from './BaseInput';
export type { BaseInputProps, InputFieldProps } from './BaseInput';

// Text Inputs
export { default as TextInput } from './TextInput';
export type { TextInputProps } from './TextInput';

export { default as EmailInput } from './EmailInput';
export type { EmailInputProps } from './EmailInput';

export { default as PasswordInput } from './PasswordInput';
export type { PasswordInputProps } from './PasswordInput';

export { default as TextAreaInput } from './TextAreaInput';
export type { TextAreaInputProps } from './TextAreaInput';

export { default as NumberInput } from './NumberInput';
export type { NumberInputProps } from './NumberInput';

// Selection Inputs
export { default as SelectInput } from './SelectInput';
export type { SelectInputProps, SelectOption } from './SelectInput';

export { default as RadioInput } from './RadioInput';
export type { RadioInputProps, RadioOption } from './RadioInput';

export { default as CheckboxInput } from './CheckboxInput';
export type { CheckboxInputProps } from './CheckboxInput';

// Specialized Inputs
export { default as DateInput } from './DateInput';
export type { DateInputProps } from './DateInput';

export { default as FileUploadInput } from './FileUploadInput';
export type { FileUploadInputProps } from './FileUploadInput';

export { default as AddressInput } from './AddressInput';
export type { AddressInputProps, AddressData } from './AddressInput';

export { default as RatingInput } from './RatingInput';
export type { RatingInputProps } from './RatingInput';

export { default as PhoneInput } from './PhoneInput';
export type { PhoneInputProps } from './PhoneInput';

// Re-export all components as a single object for convenience
import BaseInput from './BaseInput';
import TextInput from './TextInput';
import EmailInput from './EmailInput';
import PasswordInput from './PasswordInput';
import TextAreaInput from './TextAreaInput';
import NumberInput from './NumberInput';
import SelectInput from './SelectInput';
import RadioInput from './RadioInput';
import CheckboxInput from './CheckboxInput';
import DateInput from './DateInput';
import FileUploadInput from './FileUploadInput';
import AddressInput from './AddressInput';
import RatingInput from './RatingInput';
import PhoneInput from './PhoneInput';

export const Inputs = {
  BaseInput,
  TextInput,
  EmailInput,
  PasswordInput,
  TextAreaInput,
  NumberInput,
  SelectInput,
  RadioInput,
  CheckboxInput,
  DateInput,
  FileUploadInput,
  AddressInput,
  RatingInput,
  PhoneInput,
} as const;
