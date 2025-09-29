# MUI Components

This directory contains reusable Material-UI components that have been customized for the Innovation Hub Management System.

## Components Overview

### Buttons
- **MuiButton**: Enhanced button with loading states and consistent styling
- **MuiIconButton**: Icon button with tooltip support

### Forms
- **MuiTextField**: Text input field with validation support
- **MuiSelect**: Dropdown select with helper text
- **MuiCheckbox**: Checkbox with label and helper text
- **MuiRadioGroup**: Radio button group with options
- **MuiForm**: Form wrapper with consistent styling and layout

### Modals
- **MuiModal**: Flexible modal dialog with customizable content
- **MuiConfirmModal**: Pre-built confirmation dialog

## Usage Examples

### Basic Form
```tsx
import { MuiForm, MuiTextField, MuiButton } from '../components/mui';

const MyForm = () => {
  const [name, setName] = useState('');
  
  return (
    <MuiForm title="User Form" onSubmit={handleSubmit}>
      <MuiTextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <MuiButton type="submit" variant="contained">
        Submit
      </MuiButton>
    </MuiForm>
  );
};
```

### Modal Usage
```tsx
import { MuiModal, MuiButton } from '../components/mui';

const MyComponent = () => {
  const [modalOpen, setModalOpen] = useState(false);
  
  return (
    <>
      <MuiButton onClick={() => setModalOpen(true)}>
        Open Modal
      </MuiButton>
      
      <MuiModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="My Modal"
      >
        <p>Modal content goes here</p>
      </MuiModal>
    </>
  );
};
```

### Confirmation Dialog
```tsx
import { MuiConfirmModal } from '../components/mui';

const MyComponent = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  
  const handleConfirm = () => {
    // Perform action
    setConfirmOpen(false);
  };
  
  return (
    <MuiConfirmModal
      open={confirmOpen}
      onClose={() => setConfirmOpen(false)}
      onConfirm={handleConfirm}
      title="Delete Item"
      message="Are you sure you want to delete this item?"
      confirmText="Delete"
      cancelText="Cancel"
      confirmColor="error"
    />
  );
};
```

## Theme Customization

The MUI theme is configured in `src/theme/muiTheme.ts` and includes:
- Custom color palette
- Typography settings
- Component styling overrides
- Consistent spacing and borders

## Demo Page

Visit `/mui-demo` to see all components in action with examples.

## Features

- **Consistent Styling**: All components follow the same design system
- **TypeScript Support**: Full type safety and IntelliSense
- **Loading States**: Built-in loading indicators for async operations
- **Validation**: Form validation with error states
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Responsive**: Mobile-friendly design
- **Customizable**: Easy to extend and modify
