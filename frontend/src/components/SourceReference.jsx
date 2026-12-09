import { formatSourceLabel } from '../services/chatService';

export default function SourceReference({ source }) {
  const label = formatSourceLabel(source);
  if (!label) return null;

  return (
    <span className="inline-flex items-center gap-1.5 border border-primary/15 bg-surface text-secondary px-2.5 md:px-3 py-1 rounded-sm font-label text-label-sm uppercase">
      {label}
    </span>
  );
}
