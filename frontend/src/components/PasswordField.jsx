import { useId, useState } from 'react';

export default function PasswordField({
  label,
  id: providedId,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  hint,
  required = false,
  autoComplete,
  enterKeyHint,
  compactLabel = false,
  inputRef,
}) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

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

      <div className="relative flex items-center">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`w-full bg-background border rounded-sm pl-3.5 pr-16 py-2.5 font-body text-body-md text-primary placeholder:text-secondary/60 focus:outline-none focus:ring-0 transition-colors duration-state-change ${
            error
              ? 'border-error focus:border-error'
              : 'border-primary/15 focus:border-primary'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-3 font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
        >
          {visible ? 'HIDE' : 'SHOW'}
        </button>
      </div>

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
