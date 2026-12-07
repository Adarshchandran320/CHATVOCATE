import SourceReference from './SourceReference';

export default function ChatMessage({
  role,
  content,
  sources = [],
  compact = false,
  showAssistantLabel = false,
}) {
  const paragraphs = Array.isArray(content) ? content : [content];

  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div
          className={`bg-primary text-on-primary rounded-sm ${
            compact
              ? 'px-3.5 py-2.5 max-w-[85%]'
              : 'px-4 py-3 md:px-5 md:py-3.5 max-w-[85%] md:max-w-lg'
          }`}
        >
          {paragraphs.map((text, idx) => (
            <p
              key={idx}
              className={`font-body ${compact ? 'text-body-sm' : 'text-body-md'}`}
            >
              {text}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${
        compact ? 'gap-2 max-w-[94%] self-start' : 'gap-2.5 md:gap-3'
      }`}
    >
      <div
        className={`bg-surface-raised border border-primary/15 rounded-sm flex flex-col ${
          compact ? 'p-3.5 gap-2.5' : 'p-4 md:p-6 gap-3 md:gap-4'
        }`}
      >
        {showAssistantLabel && (
          <span className="font-label text-label-sm uppercase text-secondary">
            CHATVOCATE AI
          </span>
        )}
        {paragraphs.map((text, idx) => (
          <p
            key={idx}
            className={`font-body text-primary leading-relaxed text-pretty ${
              compact ? 'text-body-sm' : 'text-body-md md:text-body-lg'
            }`}
          >
            {text}
          </p>
        ))}
      </div>

      {sources.length > 0 && (
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {sources.map((source) => (
            <SourceReference key={source} source={source} />
          ))}
        </div>
      )}
    </div>
  );
}
