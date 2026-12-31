export const MOOD_OPTIONS = [
  'Hopeful',
  'Heartbroken',
  'Grateful',
  'Lonely',
  'Confused',
  'Happy',
  'Nostalgic',
  'Just needed to write',
] as const;

export type LetterMood = (typeof MOOD_OPTIONS)[number];

export type AppRoute = 'home' | 'write' | 'explore' | 'my-letters';

export const DAILY_READ_LIMIT = 5;
export const MAX_LETTER_WORDS = 800;
export const MAX_TITLE_LENGTH = 120;
export const MAX_REPLY_LENGTH = 200;

export interface SkyPlaneSummary {
  id: string;
  mood: LetterMood | null;
  alreadyReadToday: boolean;
  isSaved: boolean;
  isSample?: boolean;
}

export interface ReadableLetter {
  id: string;
  title: string | null;
  body: string;
  mood: LetterMood | null;
  createdAt: string;
  isSaved: boolean;
  hasReplied: boolean;
  isSample?: boolean;
  isOwn?: boolean;
}

export interface OwnedLetter {
  id: string;
  title: string | null;
  body: string;
  mood: LetterMood | null;
  createdAt: string;
  replyCount: number;
}

export interface AnonymousReply {
  id: string;
  letterId: string;
  letterTitle: string | null;
  body: string;
  createdAt: string;
}

export interface SavedLetterItem {
  id: string;
  title: string | null;
  body: string;
  mood: LetterMood | null;
  createdAt: string;
  savedAt: string;
  hasReplied: boolean;
  isSample?: boolean;
}

export interface DailyReadStatus {
  readsUsed: number;
  dailyLimit: number;
  readDate: string;
}

export interface CreateLetterInput {
  title?: string;
  body: string;
  mood?: LetterMood | null;
}

export interface OpenLetterResult {
  letter: ReadableLetter;
  status: DailyReadStatus;
}

export type AppErrorCode =
  | 'DAILY_LIMIT_REACHED'
  | 'LETTER_NOT_FOUND'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INVALID_REPLY_LENGTH'
  | 'CANNOT_REPLY_OWN'
  | 'ALREADY_REPLIED'
  | 'AUTH_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class AfterwordsError extends Error {
  code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = 'AfterwordsError';
    this.code = code;
  }
}
