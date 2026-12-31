import { PaperPlane } from './PaperPlane';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  tone?: 'sky' | 'paper';
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  tone = 'paper',
}: EmptyStateProps) {
  const isSky = tone === 'sky';

  return (
    <div
      className={`mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center ${
        isSky ? 'text-[#253B56]' : 'text-[#253B56]'
      }`}
    >
      <div className="gentle-bob mb-6">
        <PaperPlane
          className="h-16 w-28"
          variant={isSky ? 'cloud' : 'cream'}
          shadow
        />
      </div>
      <h3 className="font-serif text-2xl sm:text-3xl leading-snug text-[#253B56] [text-wrap:balance]">
        {title}
      </h3>
      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#3E5166]">
        {description}
      </p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="cursor-pointer rounded-sm bg-[#253B56] px-6 py-2.5 text-sm font-medium tracking-[0.04em] text-[#F8FAFC] transition-all hover:bg-[#1B2C41] active:scale-[0.98]"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="cursor-pointer rounded-sm border border-[#253B56]/30 bg-[#FCF6E8]/70 px-6 py-2.5 text-sm font-medium text-[#253B56] transition-colors hover:bg-[#FCF6E8]"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
