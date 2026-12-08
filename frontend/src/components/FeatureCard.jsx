export default function FeatureCard({ number, title, description, icon }) {
  return (
    <article
      data-feature-card="true"
      className="border-t border-primary/15 pt-4 md:pt-6 flex flex-col gap-2 md:gap-3 h-full"
    >
      <header className="flex items-center justify-between">
        <span className="font-label text-label-sm md:text-label-md text-secondary uppercase">
          {number}
        </span>
        {icon && (
          <span className="text-secondary hidden md:inline-flex" aria-hidden="true">
            {icon}
          </span>
        )}
      </header>
      <h3 className="font-title text-title-md text-primary">{title}</h3>
      <p className="font-body text-body-md text-secondary leading-relaxed">
        {description}
      </p>
    </article>
  );
}
