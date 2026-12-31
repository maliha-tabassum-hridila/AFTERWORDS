import { Volume2, VolumeX } from 'lucide-react';
import type { AppRoute } from '../types/afterwords';
import type { DataMode } from '../lib/repository';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenPrivacy: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  dataMode: DataMode;
}

export function Footer({
  onNavigate,
  onOpenPrivacy,
  soundEnabled,
  onToggleSound,
  dataMode,
}: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-[#253B56]/12 bg-[#F7EBD5] text-[#253B56]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-serif text-2xl tracking-[0.14em] text-[#253B56]">
              AFTERWORDS
            </p>
            <p className="mt-2 font-hand text-2xl text-[#253B56]/75">
              &ldquo;Somewhere, someone will understand.&rdquo;
            </p>
            {dataMode === 'demo' && (
              <p className="mt-4 max-w-md text-xs leading-relaxed text-[#56657A]">
                Local demo mode is active. Letters, replies, and saved notes stay only in this browser until Supabase credentials are configured.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-[#253B56]/80">
            <button
              type="button"
              onClick={() => onNavigate('write')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#253B56]"
            >
              Send a Plane
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#253B56]"
            >
              Explore Sky
            </button>
            <button
              type="button"
              onClick={() => onNavigate('my-letters')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#253B56]"
            >
              My Letters
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#253B56]"
            >
              Privacy &amp; Safety
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#253B56]"
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#253B56]/10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#56657A]">
          <p>No profiles. No likes. No algorithms. Only words meant to travel.</p>
          <p>Anonymous &amp; quiet by design.</p>
        </div>
      </div>
    </footer>
  );
}
