import { useId } from 'react';

export default function InputField({
  label,
  id: providedId,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  hint,
  required = false,
  multiline = false,
  rows = 5,
  autoComplete,
  inputMode,
  enterKeyHint,
  compactLabel = false,
  inputRef,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const isIdentifier = type === 'email' || type === 'url';

  const baseControlClasses = [
    'w-full bg-background border rounded-sm px-3.5 py-2.5 font-body text-body-md text-primary placeholder:text-secondary/60 focus:outline-none focus:ring-0 transition-colors duration-state-change',
    error
      ? 'border-error focus:border-error'
      : 'border-primary/15 focus:border-primary',
    className,
  ].join(' ');

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={`font-label uppercase text-secondary ${
          compactLabel ? 'text-label-sm' : 'text-label-md'
        }`}
      >
        {label}
      </label>

      {multiline ? (
        <textarea
          ref={inputRef}
          id={id}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={baseControlClasses}
          {...props}
        />
      ) : (
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          enterKeyHint={enterKeyHint}
          autoCorrect={isIdentifier ? 'off' : undefined}
          autoCapitalize={isIdentifier ? 'none' : undefined}
          spellCheck={isIdentifier ? false : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={baseControlClasses}
          {...props}
        />
      )}

      {hint && !error && (
        <span id={hintId} className="font-label text-label-sm uppercase text-secondary">
          {hint}
        </span>
      )}

      {error && (
        <span id={errorId} role="alert" className="font-label text-label-sm uppercase text-error">
          {error}
        </span>
      )}
    </div>
  );
}
