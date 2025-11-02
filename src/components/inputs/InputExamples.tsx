import React, { useState } from 'react';
import { Buttons } from '../buttons';

import {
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
  SelectOption,
  RadioOption,
  AddressData,
} from './index';

const InputExamples: React.FC = () => {
  // Form state
  const [formData, setFormData] = useState({
    text: '',
    email: '',
    password: '',
    textarea: '',
    number: 0,
    select: '',
    radio: '',
    checkbox: false,
    date: '',
    files: [] as File[],
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US',
    } as AddressData,
    rating: 0,
    phone: '',
  });

  // Select options
  const selectOptions: SelectOption[] = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3', disabled: true },
  ];

  // Radio options
  const radioOptions: RadioOption[] = [
    { value: 'radio1', label: 'Radio Option 1', description: 'First option description' },
    { value: 'radio2', label: 'Radio Option 2', description: 'Second option description' },
    { value: 'radio3', label: 'Radio Option 3', description: 'Third option description' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Input Components Demo</h1>
        <p className="text-text-secondary">Comprehensive collection of form input components</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Text Inputs */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Text Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="Text Input"
              name="text"
              value={formData.text}
              onChange={(value) => setFormData(prev => ({ ...prev, text: value }))}
              placeholder="Enter text here"
              helperText="This is a helper text"
            />

            <EmailInput
              label="Email Input"
              name="email"
              value={formData.email}
              onChange={(value) => setFormData(prev => ({ ...prev, email: value }))}
              placeholder="Enter email address"
              validateOnBlur
            />

            <PasswordInput
              label="Password Input"
              name="password"
              value={formData.password}
              onChange={(value) => setFormData(prev => ({ ...prev, password: value }))}
              placeholder="Enter password"
              showStrengthIndicator
              minLength={8}
            />

            <NumberInput
              label="Number Input"
              name="number"
              value={formData.number}
              onChange={(value) => setFormData(prev => ({ ...prev, number: value }))}
              placeholder="Enter number"
              min={0}
              max={100}
              showControls
            />
          </div>

          <TextAreaInput
            label="Text Area"
            name="textarea"
            value={formData.textarea}
            onChange={(value) => setFormData(prev => ({ ...prev, textarea: value }))}
            placeholder="Enter multi-line text here"
            rows={4}
            maxLength={500}
            helperText="Maximum 500 characters"
          />
        </section>

        {/* Selection Inputs */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Selection Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              label="Select Input"
              name="select"
              value={formData.select}
              onChange={(value) => setFormData(prev => ({ ...prev, select: value as string }))}
              options={selectOptions}
              placeholder="Choose an option"
              clearable
            />

            <RadioInput
              label="Radio Input"
              name="radio"
              value={formData.radio}
              onChange={(value) => setFormData(prev => ({ ...prev, radio: value as string }))}
              options={radioOptions}
              orientation="vertical"
            />
          </div>

          <CheckboxInput
            label="Checkbox Input"
            name="checkbox"
            checked={formData.checkbox}
            onChange={(checked) => setFormData(prev => ({ ...prev, checkbox: checked }))}
            helperText="Check this box to agree to terms"
            variant="primary"
          />
        </section>

        {/* Specialized Inputs */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Specialized Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DateInput
              label="Date Input"
              name="date"
              value={formData.date}
              onChange={(value) => setFormData(prev => ({ ...prev, date: value }))}
              format="date"
              min="2024-01-01"
              max="2025-12-31"
            />

            <RatingInput
              label="Rating Input"
              name="rating"
              value={formData.rating}
              onChange={(value) => setFormData(prev => ({ ...prev, rating: value }))}
              maxRating={5}
              showLabels
              labels={['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']}
            />

            <PhoneInput
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={(value) => setFormData(prev => ({ ...prev, phone: value }))}
              placeholder="Enter your phone number"
              required
              validateOnBlur
              helperText="Enter your contact number with country code"
            />
          </div>

          <FileUploadInput
            label="File Upload"
            name="files"
            value={formData.files}
            onChange={(files) => setFormData(prev => ({ ...prev, files }))}
            accept=".pdf,.doc,.docx,.jpg,.png"
            maxSize={5}
            multiple
            maxFiles={3}
            showPreview
            helperText="Upload up to 3 files (PDF, DOC, DOCX, JPG, PNG) - Max 5MB each"
          />

          <AddressInput
            label="Address"
            name="address"
            value={formData.address}
            onChange={(address) => setFormData(prev => ({ ...prev, address }))}
            showCountry
            helperText="Enter your complete address"
          />
        </section>

        {/* Form Actions */}
        <section className="flex justify-end space-x-4 pt-6 border-t border-border-primary">
          <Buttons variant="outlined" color="default" type="button"
            onClick={() => setFormData({
              text: '',
              email: '',
              password: '',
              textarea: '',
              number: 0,
              select: '',
              radio: '',
              checkbox: false,
              date: '',
              files: [],
              address: {
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'US',
              },
              rating: 0,
              phone: '',
            })}
            className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
          >
            Reset
          </Buttons>
          <Buttons variant="contained" color="default" type="submit"
            
          >
            Submit
          </Buttons>
        </section>
      </form>

      {/* Form Data Display */}
      <section className="mt-8 p-4 bg-background-secondary rounded-lg">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Current Form Data</h3>
        <pre className="text-sm text-text-secondary overflow-auto">
          {JSON.stringify(formData, null, 2)}
        </pre>
      </section>
    </div>
  );
};

export default InputExamples;
