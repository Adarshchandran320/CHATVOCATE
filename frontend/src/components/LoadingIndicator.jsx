export default function LoadingIndicator({
  label,
  ariaLabel = 'Loading',
  bordered = false,
  className = '',
}) {
  return (
    <div
      role="progressbar"
      aria-label={label || ariaLabel}
      className={`inline-flex items-center gap-1.5 ${
        bordered
          ? 'bg-surface-raised border border-primary/15 px-3 py-2.5 rounded-sm'
          : ''
      } ${className}`}
    >
      <span className="w-1.5 h-1.5 bg-primary sq-1" />
      <span className="w-1.5 h-1.5 bg-primary sq-2" />
      <span className="w-1.5 h-1.5 bg-primary sq-3" />
      {label && (
        <span className="font-label text-label-sm uppercase text-secondary ml-1.5">
          {label}
        </span>
      )}
    </div>
  );
}
