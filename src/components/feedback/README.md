# Feedback Component System

A comprehensive feedback system for displaying user notifications with different types, animations, and global state management.

## Features

### 🎯 Feedback Types
- **Error**: Red theme for error messages
- **Warning**: Yellow theme for warnings
- **Info**: Blue theme for informational messages
- **Success**: Green theme for success messages

### 🎨 Visual Features
- **Icons**: Each type has a distinct icon (AlertCircle, AlertTriangle, Info, CheckCircle)
- **Animations**: Smooth slide-in/fade-out animations
- **Auto-hide**: Configurable auto-hide duration (default: 5 seconds for error/warning/info, 3 seconds for success)
- **Manual Close**: Users can close messages manually with the X button
- **Responsive**: Mobile-friendly design

### 🔧 Technical Features
- **Global State**: Context-based state management
- **Multiple Messages**: Support for multiple feedback messages at once
- **Positioning**: Configurable positioning (top-right, top-left, bottom-right, etc.)
- **TypeScript**: Full TypeScript support with proper types
- **Accessibility**: ARIA labels and proper semantic HTML

## Quick Start

### 1. Basic Usage

```tsx
import { useFeedback } from '../hooks/useFeedback';

const MyComponent = () => {
  const { showError, showSuccess, showWarning, showInfo } = useFeedback();

  const handleSubmit = () => {
    try {
      // Your logic here
      showSuccess('Success', 'Data saved successfully!');
    } catch (error) {
      showError('Error', 'Failed to save data.');
    }
  };

  return <button onClick={handleSubmit}>Submit</button>;
};
```

### 2. Convenience Methods

```tsx
const {
  showValidationError,
  showNetworkError,
  showSaveSuccess,
  showDeleteSuccess,
  showFormError,
  showFormSuccess,
} = useFeedback();

// Usage
showValidationError('This field is required.');
showNetworkError(); // Uses default message
showSaveSuccess('User profile updated.');
```

### 3. Advanced Usage

```tsx
const { showFeedback } = useFeedback();

// Custom duration (no auto-hide)
showFeedback({
  type: 'info',
  title: 'Processing',
  message: 'Please wait...',
  duration: 0 // No auto-hide
});
```

## API Reference

### useFeedback Hook

#### Basic Methods
- `showError(title: string, message: string, duration?: number)`
- `showWarning(title: string, message: string, duration?: number)`
- `showInfo(title: string, message: string, duration?: number)`
- `showSuccess(title: string, message: string, duration?: number)`

#### Convenience Methods
- `showValidationError(message: string)`
- `showNetworkError(message?: string)`
- `showSaveSuccess(message?: string)`
- `showDeleteSuccess(message?: string)`
- `showFormError(message: string)`
- `showFormSuccess(message: string)`
- `showLoadingInfo(message: string)`

#### Management Methods
- `hideFeedback(id: string)`
- `clearAllFeedback()`

### Feedback Component Props

```tsx
interface FeedbackProps {
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  duration?: number; // Auto-hide duration (0 = no auto-hide)
  onClose?: () => void;
  show?: boolean;
  className?: string;
}
```

### FeedbackProvider Props

```tsx
interface FeedbackProviderProps {
  children: ReactNode;
  position?: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center';
  maxItems?: number; // Maximum number of messages to show
}
```

## Styling

The component uses Tailwind CSS classes with custom CSS for animations. Key classes:

- `.feedback-container`: Main container with positioning and colors
- `.feedback-show` / `.feedback-hide`: Animation states
- `.feedback-content`: Flex layout for icon, text, and close button
- `.feedback-icon`: Icon styling with type-specific colors
- `.feedback-title`: Title text styling
- `.feedback-message`: Message text styling
- `.feedback-close`: Close button styling

## Demo

Visit `/dev/feedback-demo` to see all feedback types and features in action.

## Examples

### Form Validation
```tsx
const handleFormSubmit = (data) => {
  if (!data.email) {
    showFormError('Email is required');
    return;
  }
  
  if (!isValidEmail(data.email)) {
    showValidationError('Please enter a valid email address');
    return;
  }
  
  // Submit form
  showFormSuccess('Form submitted successfully!');
};
```

### API Error Handling
```tsx
const handleApiCall = async () => {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) {
      throw new Error('API Error');
    }
    showSaveSuccess('Data loaded successfully');
  } catch (error) {
    showNetworkError('Failed to load data. Please try again.');
  }
};
```

### Loading States
```tsx
const handleLongOperation = async () => {
  showLoadingInfo('Processing your request...');
  
  try {
    await longRunningOperation();
    showSuccess('Operation completed successfully!');
  } catch (error) {
    showError('Operation failed', 'Please try again later.');
  }
};
```

## Best Practices

1. **Use appropriate types**: Choose the right feedback type for the message
2. **Keep messages concise**: Short, clear messages are more effective
3. **Use convenience methods**: They provide consistent messaging patterns
4. **Handle loading states**: Use `showLoadingInfo` for long operations
5. **Don't overuse**: Too many feedback messages can overwhelm users
6. **Test on mobile**: Ensure messages are readable on small screens

## Customization

### Custom Positioning
```tsx
<FeedbackProvider position="bottom-center" maxItems={3}>
  <App />
</FeedbackProvider>
```

### Custom Styling
```tsx
<Feedback
  type="success"
  title="Custom"
  message="Message"
  className="custom-feedback-class"
/>
```

### Custom Duration
```tsx
showInfo('Info', 'This message stays for 10 seconds', 10000);
showLoadingInfo('Loading...'); // duration: 0 (no auto-hide)
```
