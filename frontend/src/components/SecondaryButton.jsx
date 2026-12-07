import { Link } from 'react-router-dom';

export default function SecondaryButton({
  children,
  to,
  type = 'button',
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) {
  const widthClass = fullWidth ? 'w-full' : '';
  const baseClasses = [
    'inline-flex items-center justify-center bg-transparent text-primary border border-primary/40 px-6 py-3 rounded-sm font-label text-label-md uppercase whitespace-nowrap shrink-0 transition-colors duration-state-change',
    disabled ? 'opacity-35 cursor-not-allowed' : 'hover:border-primary',
    widthClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={baseClasses} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={baseClasses} {...props}>
      {children}
    </button>
  );
}
