import { InputHTMLAttributes, forwardRef, useState } from 'react';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  variant?: 'default' | 'outlined' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

// Enhanced Input component with comprehensive features
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      startIcon,
      endIcon,
      variant = 'outlined',
      size = 'md',
      fullWidth = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    // Generate unique ID if not provided
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    // Base classes
    const baseClasses = 'input';

    // Variant classes
    const variantClasses = {
      default: 'input-default',
      outlined: 'input-outlined',
      filled: 'input-filled',
    };

    // Size classes
    const sizeClasses = {
      sm: 'input-sm',
      md: 'input-md',
      lg: 'input-lg',
    };

    // State classes
    const stateClasses = [
      error ? 'input-error' : '',
      isFocused ? 'input-focused' : '',
      props.disabled ? 'input-disabled' : '',
      startIcon ? 'input-with-start-icon' : '',
      endIcon ? 'input-with-end-icon' : '',
      fullWidth ? 'input-full-width' : '',
    ].filter(Boolean).join(' ');

    // Combine all classes
    const inputClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      stateClasses,
      className,
    ].filter(Boolean).join(' ');

    // Aria attributes for accessibility
    const ariaAttributes: Record<string, string> = {};

    if (error) {
      ariaAttributes['aria-invalid'] = 'true';
      ariaAttributes['aria-describedby'] = errorId;
    } else if (helperText) {
      ariaAttributes['aria-describedby'] = helperId;
    }

    return (
      <div className={`input-wrapper ${fullWidth ? 'input-wrapper-full-width' : ''}`}>
        {/* Label */}
        {label && (
          <label htmlFor={inputId} className="input-label">
            {label}
            {props.required && <span className="input-required">*</span>}
          </label>
        )}

        {/* Input container */}
        <div className={`input-container ${variantClasses[variant]} ${sizeClasses[size]}`}>
          {/* Start icon */}
          {startIcon && (
            <div className="input-icon input-icon-start">
              {startIcon}
            </div>
          )}

          {/* Input element */}
          <input
            ref={ref}
            id={inputId}
            className={inputClasses}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...ariaAttributes}
            {...props}
          />

          {/* End icon */}
          {endIcon && (
            <div className="input-icon input-icon-end">
              {endIcon}
            </div>
          )}
        </div>

        {/* Helper text */}
        {helperText && !error && (
          <div id={helperId} className="input-helper-text">
            {helperText}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div id={errorId} className="input-error-text">
            {error}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// TextArea component for multi-line text input
export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  variant?: 'default' | 'outlined' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  rows?: number;
  maxLength?: number;
  showCharCount?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      label,
      helperText,
      error,
      variant = 'outlined',
      size = 'md',
      fullWidth = false,
      rows = 4,
      maxLength,
      showCharCount = false,
      className = '',
      id,
      value = '',
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    // Generate unique ID if not provided
    const inputId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    // Base classes
    const baseClasses = 'textarea';

    // Variant classes
    const variantClasses = {
      default: 'textarea-default',
      outlined: 'textarea-outlined',
      filled: 'textarea-filled',
    };

    // Size classes
    const sizeClasses = {
      sm: 'textarea-sm',
      md: 'textarea-md',
      lg: 'textarea-lg',
    };

    // State classes
    const stateClasses = [
      error ? 'textarea-error' : '',
      isFocused ? 'textarea-focused' : '',
      props.disabled ? 'textarea-disabled' : '',
      fullWidth ? 'textarea-full-width' : '',
    ].filter(Boolean).join(' ');

    // Combine all classes
    const textareaClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      stateClasses,
      className,
    ].filter(Boolean).join(' ');

    // Character count
    const charCount = String(value).length;
    const isOverLimit = maxLength ? charCount > maxLength : false;

    // Aria attributes for accessibility
    const ariaAttributes: Record<string, string> = {};

    if (error) {
      ariaAttributes['aria-invalid'] = 'true';
      ariaAttributes['aria-describedby'] = errorId;
    } else if (helperText) {
      ariaAttributes['aria-describedby'] = helperId;
    }

    if (maxLength) {
      ariaAttributes['aria-maxlength'] = maxLength.toString();
    }

    return (
      <div className={`textarea-wrapper ${fullWidth ? 'textarea-wrapper-full-width' : ''}`}>
        {/* Label */}
        {label && (
          <label htmlFor={inputId} className="textarea-label">
            {label}
            {props.required && <span className="textarea-required">*</span>}
          </label>
        )}

        {/* Textarea container */}
        <div className={`textarea-container ${variantClasses[variant]} ${sizeClasses[size]}`}>
          <textarea
            ref={ref}
            id={inputId}
            className={textareaClasses}
            rows={rows}
            maxLength={maxLength}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...ariaAttributes}
            {...props}
          />
        </div>

        {/* Character count and limit */}
        {showCharCount && maxLength && (
          <div className={`textarea-char-count ${isOverLimit ? 'textarea-char-count-error' : ''}`}>
            {charCount}/{maxLength}
          </div>
        )}

        {/* Helper text */}
        {helperText && !error && (
          <div id={helperId} className="textarea-helper-text">
            {helperText}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div id={errorId} className="textarea-error-text">
            {error}
          </div>
        )}
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';

// Form field wrapper for consistent form layouts
export interface FormFieldProps {
  children: React.ReactNode;
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

export function FormField({
  children,
  label,
  helperText,
  error,
  required = false,
  className = '',
}: FormFieldProps) {
  return (
    <div className={`form-field ${className}`}>
      {label && (
        <label className="form-field-label">
          {label}
          {required && <span className="form-field-required">*</span>}
        </label>
      )}

      <div className="form-field-input">
        {children}
      </div>

      {helperText && !error && (
        <div className="form-field-helper-text">
          {helperText}
        </div>
      )}

      {error && (
        <div className="form-field-error-text">
          {error}
        </div>
      )}
    </div>
  );
}