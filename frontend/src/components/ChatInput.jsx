import { useState } from 'react';

export default function ChatInput({
  onSubmit,
  disabled = false,
  compact = false,
  placeholder = 'ASK ABOUT AN IPC SECTION...',
  ariaLabel = 'Ask a legal question',
}) {
  const [value, setValue] = useState('');

  const trimmed = value.trim();
  const canSubmit = Boolean(trimmed) && !disabled;

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    const submitted = trimmed;
    setValue('');
    const result = await onSubmit(submitted);
    if (result === false) {
      setValue((current) => (current ? current : submitted));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && e.nativeEvent?.isComposing) {
      e.preventDefault();
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex items-center gap-2 md:gap-3">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        enterKeyHint="send"
        disabled={disabled}
        className={`flex-1 bg-surface border border-primary/15 rounded-sm font-label text-primary placeholder:text-secondary/60 focus:border-primary focus:outline-none focus:ring-0 transition-colors duration-state-change ${
          compact
            ? 'px-3 py-2 text-label-sm'
            : 'px-3 py-2.5 md:px-4 md:py-3 text-label-sm md:text-label-md'
        }`}
      />
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label="Send message"
        className={`bg-primary text-on-primary rounded-sm inline-flex items-center justify-center shrink-0 transition-opacity duration-state-change ${
          compact
            ? 'w-9 h-9'
            : 'w-10 h-10 md:w-11 md:h-11'
        } ${canSubmit ? 'hover:opacity-90' : 'opacity-35 cursor-not-allowed'}`}
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="square" />
        </svg>
      </button>
    </form>
  );
}
