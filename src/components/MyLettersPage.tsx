import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookmarkMinus, Flag, Shield, Trash2 } from 'lucide-react';
import { SkyBackground } from './SkyBackground';
import { LetterReader } from './LetterReader';
import { EmptyState } from './EmptyState';
import { ReportDialog } from './ReportDialog';
import { repository } from '../lib/repository';
import { formatEditorialDate } from '../lib/utils';
import type {
  AnonymousReply,
  AppRoute,
  OwnedLetter,
  ReadableLetter,
  SavedLetterItem,
} from '../types/afterwords';

interface MyLettersPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenPrivacy: () => void;
  onSkyChanged: () => void;
}

type PrivateTab = 'sent' | 'replies' | 'saved';

export function MyLettersPage({
  onNavigate,
  onOpenPrivacy,
  onSkyChanged,
}: MyLettersPageProps) {
  const [tab, setTab] = useState<PrivateTab>('sent');
  const [sent, setSent] = useState<OwnedLetter[]>([]);
  const [replies, setReplies] = useState<AnonymousReply[]>([]);
  const [saved, setSaved] = useState<SavedLetterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [readingLetter, setReadingLetter] = useState<ReadableLetter | null>(null);
  const [readingOwnerMode, setReadingOwnerMode] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reportingReplyId, setReportingReplyId] = useState<string | null>(null);
  const [samplesDisabled, setSamplesDisabled] = useState(
    () => repository.hasDemoSamplesDisabled?.() ?? false
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mySent, myReplies, mySaved] = await Promise.all([
        repository.getMyLetters(),
        repository.getMyReplies(),
        repository.getSavedLetters(),
      ]);
      setSent(mySent);
      setReplies(myReplies);
      setSaved(mySaved);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to open your private space right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDelete = async (letterId: string) => {
    setDeletingId(letterId);
    try {
      await repository.deleteLetter(letterId);
      setSent((prev) => prev.filter((l) => l.id !== letterId));
      setReplies((prev) => prev.filter((r) => r.letterId !== letterId));
      setConfirmDeleteId(null);
      onSkyChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete letter right now.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUnsave = async (letterId: string) => {
    try {
      await repository.toggleSaveLetter(letterId, false);
      setSaved((prev) => prev.filter((l) => l.id !== letterId));
      onSkyChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove saved letter.');
    }
  };

  const handleReportReply = async (reason: string) => {
    if (!reportingReplyId) return;
    await repository.reportContent('reply', reportingReplyId, reason);
    setReplies((prev) => prev.filter((r) => r.id !== reportingReplyId));
    setReportingReplyId(null);
  };

  const handleToggleDemoSamples = () => {
    if (!repository.resetDemoSky) return;
    const nextInclude = samplesDisabled;
    repository.resetDemoSky(nextInclude);
    setSamplesDisabled(!nextInclude);
    onSkyChanged();
    loadAll();
  };

  if (readingLetter) {
    return (
      <div className="relative min-h-screen w-full pt-20 pb-20">
        <SkyBackground variant="calm" />
        <div className="relative z-10">
          <LetterReader
            letter={readingLetter}
            backLabel="Back to My Letters"
            readOnlyOwner={readingOwnerMode}
            onBack={() => {
              setReadingLetter(null);
              loadAll();
            }}
            onToggleSave={
              readingOwnerMode
                ? undefined
                : async (id, shouldSave) => {
                    await repository.toggleSaveLetter(id, shouldSave);
                    if (!shouldSave) {
                      setSaved((prev) => prev.filter((l) => l.id !== id));
                    }
                    onSkyChanged();
                  }
            }
            onSubmitReply={
              readingOwnerMode
                ? undefined
                : async (id, body) => {
                    await repository.submitReply(id, body);
                    loadAll();
                  }
            }
            onReport={
              readingOwnerMode
                ? undefined
                : async (id, reason) => {
                    await repository.reportContent('letter', id, reason);
                    setSaved((prev) => prev.filter((l) => l.id !== id));
                    setReadingLetter(null);
                    onSkyChanged();
                  }
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full pt-24 pb-24">
      <div className="fixed inset-0 -z-10">
        <SkyBackground variant="calm" />
      </div>

      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* Editorial Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-8 border-b border-[#253B56]/15">
          <div>
            <p className="font-hand text-2xl text-[#253B56]/75">
              Your private space
            </p>
            <h1 className="mt-1 font-serif text-4xl sm:text-5xl text-[#253B56]">
              My Letters
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#3E5166]">
              No one else can see this page. Your anonymous identity stays tied to this browser.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenPrivacy}
            className="cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-end text-xs font-medium text-[#253B56]/80 underline underline-offset-4 hover:text-[#253B56] whitespace-nowrap"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Privacy &amp; identity</span>
          </button>
        </div>

        {/* Clean Segmented Underline Tabs */}
        <div
          className="mt-6 flex items-center gap-7 border-b border-[#253B56]/12"
          role="tablist"
          aria-label="Private letter collections"
        >
          {(
            [
              { id: 'sent', label: 'Sent', count: sent.length },
              { id: 'replies', label: 'Replies', count: replies.length },
              { id: 'saved', label: 'Saved', count: saved.length },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative cursor-pointer pb-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? 'text-[#253B56]' : 'text-[#56657A] hover:text-[#253B56]'
                }`}
              >
                <span>{item.label}</span>
                <span className="ml-1.5 text-xs tabular-nums opacity-70">
                  {item.count}
                </span>
                {active && (
                  <motion.span
                    layoutId="my-letters-tab-indicator"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#253B56]"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="mt-8">
          {loading && (
            <div className="py-16 text-center text-sm text-[#3E5166]">
              Gathering your letters…
            </div>
          )}

          {!loading && error && (
            <div className="paper-surface rounded-[3px] p-8">
              <EmptyState
                title="We could not load your letters."
                description={error}
                actionLabel="Try Again"
                onAction={loadAll}
              />
            </div>
          )}

          {!loading && !error && tab === 'sent' && (
            <>
              {sent.length === 0 ? (
                <div className="paper-surface rounded-[3px] py-6">
                  <EmptyState
                    title="You have not sent any letters yet."
                    description="Whenever something feels heavy or unspoken, fold it into a plane and release it here."
                    actionLabel="Send a Plane"
                    onAction={() => onNavigate('write')}
                  />
                </div>
              ) : (
                <div className="paper-surface divide-y divide-[#D8C8AD]/70 rounded-[3px] px-6 sm:px-10">
                  {sent.map((letter) => (
                    <article
                      key={letter.id}
                      className="flex flex-col gap-4 py-7 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#56657A]">
                          <span className="tabular-nums">
                            {formatEditorialDate(letter.createdAt)}
                          </span>
                          {letter.mood && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{letter.mood}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {letter.replyCount}{' '}
                            {letter.replyCount === 1 ? 'reply' : 'replies'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReadingOwnerMode(true);
                            setReadingLetter({
                              id: letter.id,
                              title: letter.title,
                              body: letter.body,
                              mood: letter.mood,
                              createdAt: letter.createdAt,
                              isSaved: false,
                              hasReplied: false,
                              isOwn: true,
                            });
                          }}
                          className="cursor-pointer mt-2 block text-left font-serif text-2xl leading-snug text-[#253B56] transition-opacity hover:opacity-75"
                        >
                          {letter.title || 'Untitled Letter'}
                        </button>
                        <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-relaxed text-[#3E5166]">
                          {letter.body}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReadingOwnerMode(true);
                            setReadingLetter({
                              id: letter.id,
                              title: letter.title,
                              body: letter.body,
                              mood: letter.mood,
                              createdAt: letter.createdAt,
                              isSaved: false,
                              hasReplied: false,
                              isOwn: true,
                            });
                          }}
                          className="cursor-pointer text-xs font-medium text-[#253B56] underline underline-offset-4 hover:opacity-75"
                        >
                          Read
                        </button>

                        {confirmDeleteId === letter.id ? (
                          <div className="flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              disabled={deletingId === letter.id}
                              onClick={() => handleDelete(letter.id)}
                              className="cursor-pointer rounded-sm bg-[#8C2F1E] px-2.5 py-1 font-medium text-[#F8FAFC] hover:bg-[#722516] disabled:opacity-60"
                            >
                              {deletingId === letter.id ? 'Deleting…' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer px-1.5 py-1 font-medium text-[#56657A] hover:text-[#253B56]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(letter.id)}
                            aria-label={`Delete ${letter.title || 'Untitled Letter'}`}
                            className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-[#56657A] transition-colors hover:text-[#8C2F1E]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {!loading && !error && tab === 'replies' && (
            <>
              {replies.length === 0 ? (
                <div className="paper-surface rounded-[3px] py-6">
                  <EmptyState
                    title="No replies have arrived yet."
                    description="When a stranger catches one of your planes and leaves a few anonymous words, they will appear quietly here."
                    actionLabel="Explore Sky"
                    onAction={() => onNavigate('explore')}
                  />
                </div>
              ) : (
                <div className="paper-surface divide-y divide-[#D8C8AD]/70 rounded-[3px] px-6 sm:px-10">
                  {replies.map((reply) => (
                    <article key={reply.id} className="py-7">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#56657A]">
                        <span>
                          Someone found your letter ·{' '}
                          <span className="tabular-nums">
                            {formatEditorialDate(reply.createdAt)}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setReportingReplyId(reply.id)}
                          className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-[#56657A] hover:text-[#8C2F1E]"
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          <span>Report</span>
                        </button>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#253B56]/70">
                        On: {reply.letterTitle || 'Untitled Letter'}
                      </p>
                      <p className="mt-4 max-w-2xl font-serif text-xl sm:text-2xl leading-relaxed text-[#253B56]">
                        &ldquo;{reply.body}&rdquo;
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {!loading && !error && tab === 'saved' && (
            <>
              {saved.length === 0 ? (
                <div className="paper-surface rounded-[3px] py-6">
                  <EmptyState
                    title="Your saved shelf is empty."
                    description="When a letter you discover stays with you, save it while reading to return to it whenever you need."
                    actionLabel="Catch a Plane"
                    onAction={() => onNavigate('explore')}
                  />
                </div>
              ) : (
                <div className="paper-surface divide-y divide-[#D8C8AD]/70 rounded-[3px] px-6 sm:px-10">
                  {saved.map((letter) => (
                    <article
                      key={letter.id}
                      className="flex flex-col gap-4 py-7 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#56657A]">
                          <span className="tabular-nums">
                            {formatEditorialDate(letter.createdAt)}
                          </span>
                          {letter.mood && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{letter.mood}</span>
                            </>
                          )}
                          {letter.isSample && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Demo sample</span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReadingOwnerMode(false);
                            setReadingLetter({
                              id: letter.id,
                              title: letter.title,
                              body: letter.body,
                              mood: letter.mood,
                              createdAt: letter.createdAt,
                              isSaved: true,
                              hasReplied: letter.hasReplied,
                              isSample: letter.isSample,
                            });
                          }}
                          className="cursor-pointer mt-2 block text-left font-serif text-2xl leading-snug text-[#253B56] transition-opacity hover:opacity-75"
                        >
                          {letter.title || 'Untitled Letter'}
                        </button>
                        <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-relaxed text-[#3E5166]">
                          {letter.body}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReadingOwnerMode(false);
                            setReadingLetter({
                              id: letter.id,
                              title: letter.title,
                              body: letter.body,
                              mood: letter.mood,
                              createdAt: letter.createdAt,
                              isSaved: true,
                              hasReplied: letter.hasReplied,
                              isSample: letter.isSample,
                            });
                          }}
                          className="cursor-pointer text-xs font-medium text-[#253B56] underline underline-offset-4 hover:opacity-75"
                        >
                          Read
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUnsave(letter.id)}
                          className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-[#56657A] hover:text-[#253B56]"
                        >
                          <BookmarkMinus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Honest local Demo Mode controls (hidden when connected to Supabase) */}
        {repository.mode === 'demo' && (
          <div className="mt-10 flex flex-col gap-3 border-t border-[#253B56]/12 pt-6 text-xs text-[#3E5166] sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-lg leading-relaxed">
              Demo mode saves everything locally in this browser. Connect Supabase environment variables to switch to live anonymous sharing.
            </p>
            <button
              type="button"
              onClick={handleToggleDemoSamples}
              className="cursor-pointer self-start sm:self-center whitespace-nowrap font-medium text-[#253B56] underline underline-offset-4 hover:opacity-75"
            >
              {samplesDisabled ? 'Restore sample sky planes' : 'Clear sample planes (test empty sky)'}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {reportingReplyId && (
          <ReportDialog
            targetType="reply"
            onCancel={() => setReportingReplyId(null)}
            onSubmit={handleReportReply}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
