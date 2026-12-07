export default function SectionHeading({
  number,
  title,
  meta,
  variant = 'headline',
  className = '',
}) {
  const titleClasses =
    variant === 'display'
      ? 'font-display italic uppercase text-display-md-mobile md:text-display-md text-primary'
      : 'font-headline italic uppercase text-headline-lg-mobile md:text-headline-lg text-primary';

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {number && (
        <span className="font-label text-label-sm md:text-label-md text-secondary">
          {number}
        </span>
      )}
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={titleClasses}>{title}</h2>
        {meta && (
          <span className="font-label text-label-sm uppercase text-secondary shrink-0">
            {meta}
          </span>
        )}
      </div>
    </div>
  );
}
