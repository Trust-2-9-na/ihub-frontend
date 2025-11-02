# Input Components

A comprehensive collection of reusable input components built with React, TypeScript, and Tailwind CSS v3. All components are designed to be consistent, accessible, and highly customizable.

## Features

- 🎨 **Consistent Design**: All components follow the same design system and use theme colors
- ♿ **Accessible**: Built with accessibility in mind (ARIA attributes, keyboard navigation)
- 🔧 **TypeScript**: Full TypeScript support with comprehensive type definitions
- 🎯 **Validation**: Built-in validation with error/success states
- 📱 **Responsive**: Mobile-first design that works on all screen sizes
- 🎛️ **Customizable**: Extensive customization options through props
- 🚀 **Performance**: Optimized with React.memo and proper event handling

## Components

### Text Inputs

#### `TextInput`
Basic text input with validation and helper text.

```tsx
import { TextInput } from '@/components/inputs';

<TextInput
  label="Full Name"
  name="fullName"
  value={value}
  onChange={setValue}
  placeholder="Enter your full name"
  required
  helperText="This will be displayed on your profile"
/>
```

#### `EmailInput`
Email input with built-in validation.

```tsx
import { EmailInput } from '@/components/inputs';

<EmailInput
  label="Email Address"
  name="email"
  value={email}
  onChange={setEmail}
  validateOnBlur
  required
/>
```

#### `PasswordInput`
Password input with show/hide toggle and strength indicator.

```tsx
import { PasswordInput } from '@/components/inputs';

<PasswordInput
  label="Password"
  name="password"
  value={password}
  onChange={setPassword}
  showStrengthIndicator
  minLength={8}
  requireUppercase
  requireNumbers
  requireSpecialChars
/>
```

#### `TextAreaInput`
Multi-line text input with character count.

```tsx
import { TextAreaInput } from '@/components/inputs';

<TextAreaInput
  label="Description"
  name="description"
  value={description}
  onChange={setDescription}
  rows={4}
  maxLength={500}
  resize="vertical"
/>
```

#### `NumberInput`
Number input with increment/decrement controls and validation.

```tsx
import { NumberInput } from '@/components/inputs';

<NumberInput
  label="Age"
  name="age"
  value={age}
  onChange={setAge}
  min={0}
  max={120}
  showControls
  step={1}
/>
```

#### `PhoneInput`
Phone number input with formatting and validation for both US and international formats.

```tsx
import { PhoneInput } from '@/components/inputs';

<PhoneInput
  label="Phone Number"
  name="phone"
  value={phone}
  onChange={setPhone}
  placeholder="Enter your phone number"
  required
  validateOnBlur
  countryCode="+1"
  showCountryCode
  helperText="Enter your contact number with country code"
/>
```

**Features:**
- Automatic formatting as user types
- Support for US format: `(123) 456-7890`
- Support for international format: `+1 234 567 8900`
- Built-in validation for phone number formats
- Country code display option
- Real-time validation on blur or change

### Selection Inputs

#### `SelectInput`
Dropdown select with search and clear options.

```tsx
import { SelectInput } from '@/components/inputs';

const options = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3', disabled: true },
];

<SelectInput
  label="Choose Option"
  name="option"
  value={selectedOption}
  onChange={setSelectedOption}
  options={options}
  clearable
  placeholder="Select an option"
/>
```

#### `RadioInput`
Radio button group for single selection.

```tsx
import { RadioInput } from '@/components/inputs';

const options = [
  { value: 'option1', label: 'Option 1', description: 'First option' },
  { value: 'option2', label: 'Option 2', description: 'Second option' },
];

<RadioInput
  label="Select One"
  name="choice"
  value={selectedChoice}
  onChange={setSelectedChoice}
  options={options}
  orientation="vertical"
/>
```

#### `CheckboxInput`
Custom styled checkbox with variants.

```tsx
import { CheckboxInput } from '@/components/inputs';

<CheckboxInput
  label="I agree to the terms and conditions"
  name="agreement"
  checked={agreed}
  onChange={setAgreed}
  variant="primary"
  size="md"
/>
```

### Specialized Inputs

#### `DateInput`
Date picker with various formats and validation.

```tsx
import { DateInput } from '@/components/inputs';

<DateInput
  label="Birth Date"
  name="birthDate"
  value={birthDate}
  onChange={setBirthDate}
  format="date"
  min="1900-01-01"
  max="2024-12-31"
  showCalendarIcon
/>
```

#### `FileUploadInput`
File upload with drag-and-drop support.

```tsx
import { FileUploadInput } from '@/components/inputs';

<FileUploadInput
  label="Upload Files"
  name="files"
  value={files}
  onChange={setFiles}
  accept=".pdf,.doc,.docx,.jpg,.png"
  maxSize={5}
  multiple
  maxFiles={3}
  showPreview
/>
```

#### `AddressInput`
Structured address input with multiple fields.

```tsx
import { AddressInput } from '@/components/inputs';

<AddressInput
  label="Address"
  name="address"
  value={address}
  onChange={setAddress}
  showCountry
  helperText="Enter your complete address"
/>
```

#### `RatingInput`
Star rating input with customizable labels.

```tsx
import { RatingInput } from '@/components/inputs';

<RatingInput
  label="Rate this item"
  name="rating"
  value={rating}
  onChange={setRating}
  maxRating={5}
  showLabels
  labels={['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']}
/>
```

## Usage Examples

### Basic Form

```tsx
import React, { useState } from 'react';
import {
  TextInput,
  EmailInput,
  PasswordInput,
  SelectInput,
  CheckboxInput,
  Buttons
} from '@/components/inputs';

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    country: '',
    newsletter: false
  });

  const countries = [
    { value: 'us', label: 'United States' },
    { value: 'ca', label: 'Canada' },
    { value: 'uk', label: 'United Kingdom' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <TextInput
        label="Full Name"
        name="name"
        value={formData.name}
        onChange={(value) => setFormData(prev => ({ ...prev, name: value }))}
        required
      />

      <EmailInput
        label="Email"
        name="email"
        value={formData.email}
        onChange={(value) => setFormData(prev => ({ ...prev, email: value }))}
        validateOnBlur
        required
      />

      <PasswordInput
        label="Password"
        name="password"
        value={formData.password}
        onChange={(value) => setFormData(prev => ({ ...prev, password: value }))}
        showStrengthIndicator
        required
      />

      <SelectInput
        label="Country"
        name="country"
        value={formData.country}
        onChange={(value) => setFormData(prev => ({ ...prev, country: value as string }))}
        options={countries}
        placeholder="Select your country"
      />

      <CheckboxInput
        label="Subscribe to newsletter"
        name="newsletter"
        checked={formData.newsletter}
        onChange={(checked) => setFormData(prev => ({ ...prev, newsletter: checked }))}
      />

      <Buttons type="submit" variant="contained" color="primary">
        Submit
      </Buttons>
    </form>
  );
};
```

### Using the Inputs Object

```tsx
import { Inputs } from '@/components/inputs';

// Use the Inputs object for convenience
<Inputs.TextInput
  label="Name"
  name="name"
  value={name}
  onChange={setName}
/>

<Inputs.EmailInput
  label="Email"
  name="email"
  value={email}
  onChange={setEmail}
/>
```

## Common Props

All input components share these common props:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | - | Label text for the input |
| `name` | `string` | - | Name attribute for the input |
| `value` | `any` | - | Current value of the input |
| `onChange` | `(value: any) => void` | - | Callback when value changes |
| `onBlur` | `() => void` | - | Callback when input loses focus |
| `placeholder` | `string` | - | Placeholder text |
| `required` | `boolean` | `false` | Whether the input is required |
| `disabled` | `boolean` | `false` | Whether the input is disabled |
| `error` | `string` | - | Error message to display |
| `success` | `string` | - | Success message to display |
| `helperText` | `string` | - | Helper text to display |
| `className` | `string` | - | Additional CSS classes |
| `id` | `string` | - | ID attribute (defaults to name) |

## Styling

All components use Tailwind CSS v3 and the project's theme colors. The styling is consistent across all components and follows the design system defined in `src/theme/colors.ts`.

### Theme Colors Used

- `text-primary`, `text-secondary`, `text-tertiary` - Text colors
- `background-primary`, `background-secondary`, `background-tertiary` - Background colors
- `border-primary`, `border-secondary` - Border colors
- `primary-500`, `primary-600` - Primary brand colors
- `error`, `success`, `warning`, `info` - Status colors

## Accessibility

All components are built with accessibility in mind:

- Proper ARIA labels and descriptions
- Keyboard navigation support
- Screen reader compatibility
- Focus management
- Error announcements
- Required field indicators

## TypeScript Support

All components are fully typed with TypeScript. Import the types you need:

```tsx
import type { 
  TextInputProps, 
  EmailInputProps, 
  SelectOption, 
  RadioOption,
  AddressData 
} from '@/components/inputs';
```

## Development

To add a new input component:

1. Create the component file in `src/components/inputs/`
2. Follow the existing patterns for props and styling
3. Add proper TypeScript types
4. Export from `src/components/inputs/index.ts`
5. Add to the `Inputs` object for convenience
6. Update this README with usage examples

## Examples

See `src/components/inputs/InputExamples.tsx` for a comprehensive demo of all input components.
