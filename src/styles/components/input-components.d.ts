/**
 * TypeScript definitions for Input Components CSS classes
 * Provides IntelliSense support for CSS class names
 */

declare global {
  namespace InputComponents {
    // Base Classes
    type Container = 'input-container';
    type Label = 'input-label';
    type LabelRequired = 'input-label-required';
    type Field = 'input-field';
    type FieldDefault = 'input-field-default';
    type FieldError = 'input-field-error';
    type FieldSuccess = 'input-field-success';
    type FieldSm = 'input-field-sm';
    type FieldMd = 'input-field-md';
    type FieldLg = 'input-field-lg';

    // Wrapper & Positioning
    type Wrapper = 'input-wrapper';
    type WrapperWithIcon = 'input-wrapper-with-icon';
    type WrapperWithControls = 'input-wrapper-with-controls';

    // Icons & Controls
    type StatusIcon = 'input-status-icon';
    type StatusIconWithControls = 'input-status-icon-with-controls';
    type StatusIconError = 'input-status-icon-error';
    type StatusIconSuccess = 'input-status-icon-success';
    type StatusIconSize = 'input-status-icon-size';
    type ActionButton = 'input-action-button';
    type ActionButtonRight = 'input-action-button-right';
    type ActionButtonRightWithStatus = 'input-action-button-right-with-status';
    type ActionButtonSize = 'input-action-button-size';

    // Messages & Feedback
    type MessageContainer = 'input-message-container';
    type ErrorMessage = 'input-error-message';
    type ErrorIcon = 'input-error-icon';
    type ErrorText = 'input-error-text';
    type SuccessMessage = 'input-success-message';
    type SuccessIcon = 'input-success-icon';
    type SuccessText = 'input-success-text';
    type HelperText = 'input-helper-text';

    // Phone Input
    type PhoneCountryCode = 'phone-input-country-code';
    type PhoneCountryDisplay = 'phone-input-country-display';
    type PhoneIcon = 'phone-input-icon';
    type PhoneIconSize = 'phone-input-icon-size';
    type PhoneIconError = 'phone-input-icon-error';
    type PhoneIconDefault = 'phone-input-icon-default';

    // Number Input
    type NumberControls = 'number-input-controls';
    type NumberControlButton = 'number-input-control-button';
    type NumberControlSm = 'number-input-control-sm';
    type NumberControlMd = 'number-input-control-md';
    type NumberControlLg = 'number-input-control-lg';

    // TextArea Input
    type TextAreaInput = 'textarea-input';
    type TextAreaCharacterCount = 'textarea-character-count';
    type TextAreaCharacterCountLabel = 'textarea-character-count-label';
    type TextAreaCharacterCountValue = 'textarea-character-count-value';
    type TextAreaCharacterCountWarning = 'textarea-character-count-warning';
    type TextAreaCharacterCountError = 'textarea-character-count-error';
    type TextAreaCharacterCountDefault = 'textarea-character-count-default';

    // Password Input
    type PasswordToggle = 'password-input-toggle';
    type PasswordToggleSize = 'password-input-toggle-size';
    type PasswordStrengthContainer = 'password-strength-container';
    type PasswordStrengthBarContainer = 'password-strength-bar-container';
    type PasswordStrengthBar = 'password-strength-bar';
    type PasswordStrengthBarFill = 'password-strength-bar-fill';
    type PasswordStrengthBarWeak = 'password-strength-bar-weak';
    type PasswordStrengthBarFair = 'password-strength-bar-fair';
    type PasswordStrengthBarGood = 'password-strength-bar-good';
    type PasswordStrengthBarStrong = 'password-strength-bar-strong';
    type PasswordStrengthLabel = 'password-strength-label';
    type PasswordStrengthLabelWeak = 'password-strength-label-weak';
    type PasswordStrengthLabelFair = 'password-strength-label-fair';
    type PasswordStrengthLabelGood = 'password-strength-label-good';
    type PasswordStrengthLabelStrong = 'password-strength-label-strong';

    // Select Input
    type SelectArrow = 'select-input-arrow';
    type SelectArrowIcon = 'select-input-arrow-icon';
    type SelectArrowSize = 'select-input-arrow-size';
    type SelectClear = 'select-input-clear';
    type SelectClearSize = 'select-input-clear-size';

    // Animations & Transitions
    type FocusRing = 'input-focus-ring';
    type HoverEffect = 'input-hover-effect';
    type Transition = 'input-transition';
    type TransitionFast = 'input-transition-fast';

    // Utility Classes
    type Group = 'input-group';
    type GroupTight = 'input-group-tight';
    type GroupLoose = 'input-group-loose';
    type Row = 'input-row';
    type RowItem = 'input-row-item';
    type WithPrefix = 'input-with-prefix';
    type Prefix = 'input-prefix';
    type WithSuffix = 'input-with-suffix';
    type Suffix = 'input-suffix';

    // Accessibility
    type ScreenReaderOnly = 'sr-only';

    // Union types for common use cases
    type AllClasses = 
      | Container | Label | LabelRequired | Field | FieldDefault | FieldError | FieldSuccess
      | FieldSm | FieldMd | FieldLg | Wrapper | WrapperWithIcon | WrapperWithControls
      | StatusIcon | StatusIconWithControls | StatusIconError | StatusIconSuccess | StatusIconSize
      | ActionButton | ActionButtonRight | ActionButtonRightWithStatus | ActionButtonSize
      | MessageContainer | ErrorMessage | ErrorIcon | ErrorText | SuccessMessage | SuccessIcon | SuccessText | HelperText
      | PhoneCountryCode | PhoneCountryDisplay | PhoneIcon | PhoneIconSize | PhoneIconError | PhoneIconDefault
      | NumberControls | NumberControlButton | NumberControlSm | NumberControlMd | NumberControlLg
      | TextAreaInput | TextAreaCharacterCount | TextAreaCharacterCountLabel | TextAreaCharacterCountValue
      | TextAreaCharacterCountWarning | TextAreaCharacterCountError | TextAreaCharacterCountDefault
      | PasswordToggle | PasswordToggleSize | PasswordStrengthContainer | PasswordStrengthBarContainer
      | PasswordStrengthBar | PasswordStrengthBarFill | PasswordStrengthBarWeak | PasswordStrengthBarFair
      | PasswordStrengthBarGood | PasswordStrengthBarStrong | PasswordStrengthLabel | PasswordStrengthLabelWeak
      | PasswordStrengthLabelFair | PasswordStrengthLabelGood | PasswordStrengthLabelStrong
      | SelectArrow | SelectArrowIcon | SelectArrowSize | SelectClear | SelectClearSize
      | FocusRing | HoverEffect | Transition | TransitionFast
      | Group | GroupTight | GroupLoose | Row | RowItem | WithPrefix | Prefix | WithSuffix | Suffix
      | ScreenReaderOnly;
  }
}

export {};
