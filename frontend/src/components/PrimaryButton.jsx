import { Link } from 'react-router-dom';

export default function PrimaryButton({
  children,
  to,
  type = 'button',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) {
  const sizeClasses =
    size === 'sm' ? 'px-5 py-2' : 'px-6 py-3';
  const widthClass = fullWidth ? 'w-full' : '';
  const baseClasses = [
    'inline-flex items-center justify-center bg-primary text-on-primary rounded-sm font-label text-label-md uppercase whitespace-nowrap shrink-0 transition-opacity duration-state-change',
    disabled
      ? 'opacity-35 cursor-not-allowed'
      : 'hover:opacity-90',
    sizeClasses,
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
