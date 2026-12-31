import {
  AfterwordsError,
  DAILY_READ_LIMIT,
  MAX_REPLY_LENGTH,
  MAX_TITLE_LENGTH,
  type AnonymousReply,
  type CreateLetterInput,
  type DailyReadStatus,
  type LetterMood,
  type OpenLetterResult,
  type OwnedLetter,
  type SavedLetterItem,
  type SkyPlaneSummary,
} from '../types/afterwords';
import { isSupabaseConfigured, supabase } from './supabase';
import { createClientId, getUtcDateKey } from './utils';

export type DataMode = 'supabase' | 'demo';

export interface AfterwordsRepository {
  readonly mode: DataMode;
  ensureSession(): Promise<string>;
  getSkyPlanes(): Promise<SkyPlaneSummary[]>;
  getDailyReadStatus(): Promise<DailyReadStatus>;
  openLetter(letterId: string): Promise<OpenLetterResult>;
  createLetter(input: CreateLetterInput): Promise<OwnedLetter>;
  deleteLetter(letterId: string): Promise<void>;
  getMyLetters(): Promise<OwnedLetter[]>;
  getMyReplies(): Promise<AnonymousReply[]>;
  submitReply(letterId: string, body: string): Promise<void>;
  getSavedLetters(): Promise<SavedLetterItem[]>;
  toggleSaveLetter(letterId: string, shouldSave: boolean): Promise<void>;
  reportContent(targetType: 'letter' | 'reply', targetId: string, reason: string): Promise<void>;
  // Demo-only helpers (no-op in Supabase mode)
  resetDemoSky?(includeSamples: boolean): void;
  hasDemoSamplesDisabled?(): boolean;
}

/* -------------------------------------------------------------------------- */
/* Demo Mode Repository (localStorage only — strictly separated from cloud)   */
/* -------------------------------------------------------------------------- */

const DEMO_STORAGE_KEY = 'afterwords_demo_store_v1';

interface DemoLetterRecord {
  id: string;
  ownerId: string;
  title: string | null;
  body: string;
  mood: LetterMood | null;
  createdAt: string;
  isSample: boolean;
}

interface DemoReplyRecord {
  id: string;
  letterId: string;
  ownerId: string;
  replierId: string;
  body: string;
  createdAt: string;
}

interface DemoStore {
  userId: string;
  letters: DemoLetterRecord[];
  replies: DemoReplyRecord[];
  savedIds: string[];
  dailyReads: Record<string, string[]>; // dateKey -> letterIds[]
  reports: Array<{ id: string; targetType: 'letter' | 'reply'; targetId: string; reason: string; createdAt: string }>;
  samplesDisabled: boolean;
  seeded: boolean;
}

function buildDemoSampleLetters(): DemoLetterRecord[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'demo-sample-1',
      ownerId: 'demo-stranger-a',
      title: 'To the version of me who kept the porch light on',
      body: `You stayed up far too many nights checking your phone for a message that had already chosen not to come. I used to be embarrassed by how long it took to stop hoping, how many excuses I folded neatly and placed beside the door just in case.\n\nI want you to know the quiet gets gentler. One Tuesday morning, you will open the window to hear the rain and realize your chest does not hurt anymore. You will still remember the good parts without needing to return to them.\n\nThank you for leaving the light on long enough to find your own way back inside.`,
      mood: 'Hopeful',
      createdAt: new Date(now - day * 2).toISOString(),
      isSample: true,
    },
    {
      id: 'demo-sample-2',
      ownerId: 'demo-stranger-b',
      title: 'Blue ceramic mug',
      body: `After we stopped speaking, I packed everything neatly except the chipped mug from the corner bakery. I kept telling myself it was just a good mug for black tea.\n\nThe truth is, it felt like letting go of the only ordinary thing we had left. Today I finally dropped it by accident on the kitchen tile, and instead of crying like I feared, I swept up the pieces and sat quietly by the stove.\n\nI hope wherever you are drinking coffee now, the mornings feel calm.`,
      mood: 'Nostalgic',
      createdAt: new Date(now - day * 4).toISOString(),
      isSample: true,
    },
    {
      id: 'demo-sample-3',
      ownerId: 'demo-stranger-c',
      title: null,
      body: `Nobody warns you that you can be surrounded by people who care about you and still feel like you are standing behind thick glass.\n\nI smiled through three dinners this week and drove home in complete silence afterward. I am not asking anyone to fix me. I just wish there were a simpler way to say, "I am tired of being the reliable one tonight."`,
      mood: 'Lonely',
      createdAt: new Date(now - day * 5).toISOString(),
      isSample: true,
    },
    {
      id: 'demo-sample-4',
      ownerId: 'demo-stranger-d',
      title: 'For the bus driver on Route 14',
      body: `It was pouring rain on a Thursday evening and I had just left a hospital room where I felt completely small. I stood at the curb crying under a broken umbrella, and you waited an extra ten seconds even though the light had already turned.\n\nWhen I got on, you just handed me a folded napkin from the glovebox and said nothing at all. You never knew my name, and I never thanked you properly.\n\nI still think about that napkin whenever the world feels too sharp.`,
      mood: 'Grateful',
      createdAt: new Date(now - day * 7).toISOString(),
      isSample: true,
    },
    {
      id: 'demo-sample-5',
      ownerId: 'demo-stranger-e',
      title: 'I did not know how to say I was proud of you',
      body: `In our house, pride always came disguised as advice. When you called to tell me you were moving across the country with two suitcases and a borrowed coat, I spent ten minutes asking about your lease and your tires.\n\nI hung up and realized I never said the only sentence that mattered: you are braver than I ever was at twenty-three. I keep waiting for the right holiday to say it out loud. Maybe today I will stop waiting.`,
      mood: 'Confused',
      createdAt: new Date(now - day * 9).toISOString(),
      isSample: true,
    },
    {
      id: 'demo-sample-6',
      ownerId: 'demo-stranger-f',
      title: 'First apartment window',
      body: `I have one folding chair, half a box of books, and a radiator that clanks like a distant train. From the fourth floor I can see someone practicing trumpet in the park and clouds turning peach over the rooftops.\n\nFor the first time in years, the quiet in this room belongs entirely to me. I am genuinely happy tonight, and I wanted to leave that somewhere before the rush of tomorrow begins.`,
      mood: 'Happy',
      createdAt: new Date(now - day * 1).toISOString(),
      isSample: true,
    },
  ];
}

function readDemoStore(): DemoStore {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoStore;
      if (parsed && typeof parsed.userId === 'string' && Array.isArray(parsed.letters)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh store if storage is corrupted or unavailable
  }

  const fresh: DemoStore = {
    userId: `local-${createClientId()}`,
    letters: buildDemoSampleLetters(),
    replies: [],
    savedIds: [],
    dailyReads: {},
    reports: [],
    samplesDisabled: false,
    seeded: true,
  };
  writeDemoStore(fresh);
  return fresh;
}

function writeDemoStore(store: DemoStore): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
  } catch {
    throw new AfterwordsError('NETWORK_ERROR', 'Unable to save in this browser’s storage. Check your storage settings and try again.');
  }
}

class DemoLocalRepository implements AfterwordsRepository {
  readonly mode: DataMode = 'demo';

  async ensureSession(): Promise<string> {
    const store = readDemoStore();
    return store.userId;
  }

  async getSkyPlanes(): Promise<SkyPlaneSummary[]> {
    const store = readDemoStore();
    const today = getUtcDateKey();
    const readToday = new Set(store.dailyReads[today] ?? []);
    const saved = new Set(store.savedIds);
    const reportedLetterIds = new Set(
      store.reports.filter((r) => r.targetType === 'letter').map((r) => r.targetId)
    );

    return store.letters
      .filter((l) => l.ownerId !== store.userId && !reportedLetterIds.has(l.id))
      .sort((a, b) => {
        const aRead = readToday.has(a.id) ? 1 : 0;
        const bRead = readToday.has(b.id) ? 1 : 0;
        if (aRead !== bRead) return aRead - bRead;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .map((l) => ({
        id: l.id,
        mood: l.mood,
        alreadyReadToday: readToday.has(l.id),
        isSaved: saved.has(l.id),
        isSample: l.isSample,
      }));
  }

  async getDailyReadStatus(): Promise<DailyReadStatus> {
    const store = readDemoStore();
    const today = getUtcDateKey();
    const readsToday = store.dailyReads[today] ?? [];
    return {
      readsUsed: readsToday.length,
      dailyLimit: DAILY_READ_LIMIT,
      readDate: today,
    };
  }

  async openLetter(letterId: string): Promise<OpenLetterResult> {
    const store = readDemoStore();
    const today = getUtcDateKey();
    const letter = store.letters.find((l) => l.id === letterId);

    if (!letter) {
      throw new AfterwordsError('LETTER_NOT_FOUND', 'This paper airplane seems to have drifted away.');
    }

    const readsToday = store.dailyReads[today] ?? [];
    const isOwn = letter.ownerId === store.userId;
    const alreadyRead = readsToday.includes(letterId);

    if (!isOwn && !alreadyRead) {
      if (readsToday.length >= DAILY_READ_LIMIT) {
        throw new AfterwordsError(
          'DAILY_LIMIT_REACHED',
          'The sky is quiet for today. Come back tomorrow. There are more stories waiting.'
        );
      }
      store.dailyReads[today] = [...readsToday, letterId];
      writeDemoStore(store);
    }

    const updatedReads = store.dailyReads[today] ?? [];
    const hasReplied = store.replies.some(
      (r) => r.letterId === letter.id && r.replierId === store.userId
    );

    return {
      letter: {
        id: letter.id,
        title: letter.title,
        body: letter.body,
        mood: letter.mood,
        createdAt: letter.createdAt,
        isSaved: store.savedIds.includes(letter.id),
        hasReplied,
        isSample: letter.isSample,
        isOwn,
      },
      status: {
        readsUsed: updatedReads.length,
        dailyLimit: DAILY_READ_LIMIT,
        readDate: today,
      },
    };
  }

  async createLetter(input: CreateLetterInput): Promise<OwnedLetter> {
    const body = input.body.trim();
    const title = input.title?.trim() || null;

    if (!body) {
      throw new AfterwordsError('UNKNOWN', 'Please write a few words before folding your letter.');
    }
    if (title && title.length > MAX_TITLE_LENGTH) {
      throw new AfterwordsError('UNKNOWN', `Titles must be ${MAX_TITLE_LENGTH} characters or fewer.`);
    }

    const store = readDemoStore();
    const newLetter: DemoLetterRecord = {
      id: createClientId(),
      ownerId: store.userId,
      title,
      body,
      mood: input.mood ?? null,
      createdAt: new Date().toISOString(),
      isSample: false,
    };

    store.letters.unshift(newLetter);
    writeDemoStore(store);

    return {
      id: newLetter.id,
      title: newLetter.title,
      body: newLetter.body,
      mood: newLetter.mood,
      createdAt: newLetter.createdAt,
      replyCount: 0,
    };
  }

  async deleteLetter(letterId: string): Promise<void> {
    const store = readDemoStore();
    store.letters = store.letters.filter((l) => !(l.id === letterId && l.ownerId === store.userId));
    store.replies = store.replies.filter((r) => r.letterId !== letterId);
    store.savedIds = store.savedIds.filter((id) => id !== letterId);
    writeDemoStore(store);
  }

  async getMyLetters(): Promise<OwnedLetter[]> {
    const store = readDemoStore();
    return store.letters
      .filter((l) => l.ownerId === store.userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((l) => ({
        id: l.id,
        title: l.title,
        body: l.body,
        mood: l.mood,
        createdAt: l.createdAt,
        replyCount: store.replies.filter((r) => r.letterId === l.id).length,
      }));
  }

  async getMyReplies(): Promise<AnonymousReply[]> {
    const store = readDemoStore();
    const reportedReplyIds = new Set(
      store.reports.filter((r) => r.targetType === 'reply').map((r) => r.targetId)
    );
    const letterMap = new Map(store.letters.map((l) => [l.id, l]));

    return store.replies
      .filter((r) => r.ownerId === store.userId && !reportedReplyIds.has(r.id))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => ({
        id: r.id,
        letterId: r.letterId,
        letterTitle: letterMap.get(r.letterId)?.title ?? null,
        body: r.body,
        createdAt: r.createdAt,
      }));
  }

  async submitReply(letterId: string, rawBody: string): Promise<void> {
    const body = rawBody.trim();
    if (!body || body.length > MAX_REPLY_LENGTH) {
      throw new AfterwordsError(
        'INVALID_REPLY_LENGTH',
        `Replies must be between 1 and ${MAX_REPLY_LENGTH} characters.`
      );
    }

    const store = readDemoStore();
    const target = store.letters.find((l) => l.id === letterId);
    if (!target) {
      throw new AfterwordsError('LETTER_NOT_FOUND', 'This letter is no longer in the sky.');
    }
    if (target.ownerId === store.userId) {
      throw new AfterwordsError('CANNOT_REPLY_OWN', 'You cannot leave a reply on your own letter.');
    }
    if (store.replies.some((r) => r.letterId === letterId && r.replierId === store.userId)) {
      throw new AfterwordsError('ALREADY_REPLIED', 'You have already left words for this letter.');
    }

    store.replies.unshift({
      id: createClientId(),
      letterId: target.id,
      ownerId: target.ownerId,
      replierId: store.userId,
      body,
      createdAt: new Date().toISOString(),
    });
    writeDemoStore(store);
  }

  async getSavedLetters(): Promise<SavedLetterItem[]> {
    const store = readDemoStore();
    const letterMap = new Map(store.letters.map((l) => [l.id, l]));

    return store.savedIds
      .map((id) => letterMap.get(id))
      .filter((l): l is DemoLetterRecord => Boolean(l))
      .map((l) => ({
        id: l.id,
        title: l.title,
        body: l.body,
        mood: l.mood,
        createdAt: l.createdAt,
        savedAt: l.createdAt,
        hasReplied: store.replies.some(
          (r) => r.letterId === l.id && r.replierId === store.userId
        ),
        isSample: l.isSample,
      }));
  }

  async toggleSaveLetter(letterId: string, shouldSave: boolean): Promise<void> {
    const store = readDemoStore();
    if (shouldSave) {
      if (!store.savedIds.includes(letterId)) {
        store.savedIds.unshift(letterId);
      }
    } else {
      store.savedIds = store.savedIds.filter((id) => id !== letterId);
    }
    writeDemoStore(store);
  }

  async reportContent(
    targetType: 'letter' | 'reply',
    targetId: string,
    reason: string
  ): Promise<void> {
    const store = readDemoStore();
    if (store.reports.some((r) => r.targetType === targetType && r.targetId === targetId)) {
      return;
    }
    store.reports.push({
      id: createClientId(),
      targetType,
      targetId,
      reason: reason.trim().slice(0, 300),
      createdAt: new Date().toISOString(),
    });
    writeDemoStore(store);
  }

  resetDemoSky(includeSamples: boolean): void {
    const store = readDemoStore();
    const ownLetters = store.letters.filter((l) => !l.isSample);
    store.letters = includeSamples ? [...ownLetters, ...buildDemoSampleLetters()] : ownLetters;
    store.samplesDisabled = !includeSamples;
    if (!includeSamples) {
      store.savedIds = store.savedIds.filter((id) => !id.startsWith('demo-sample-'));
    }
    writeDemoStore(store);
  }

  hasDemoSamplesDisabled(): boolean {
    return readDemoStore().samplesDisabled;
  }
}

/* -------------------------------------------------------------------------- */
/* Production Supabase Repository (Anonymous Auth + RLS + Server RPCs)        */
/* -------------------------------------------------------------------------- */

function mapSupabaseError(
  error: { message?: string; code?: string; details?: string | null; hint?: string | null } | null,
  context?: string
): AfterwordsError {
  if (error) {
    console.error(`[AFTERWORDS Supabase${context ? `:${context}` : ''}]`, error);
  }

  const msg = error?.message ?? '';
  const code = error?.code ?? '';

  if (msg.includes('DAILY_LIMIT_REACHED')) {
    return new AfterwordsError(
      'DAILY_LIMIT_REACHED',
      'The sky is quiet for today. Come back tomorrow. There are more stories waiting.'
    );
  }
  if (msg.includes('LETTER_NOT_FOUND')) {
    return new AfterwordsError('LETTER_NOT_FOUND', 'This letter is no longer drifting in the sky.');
  }
  if (msg.includes('RATE_LIMIT_EXCEEDED')) {
    return new AfterwordsError('RATE_LIMIT_EXCEEDED', 'Please pause a moment before sending another reply.');
  }
  if (msg.includes('CANNOT_REPLY_OWN')) {
    return new AfterwordsError('CANNOT_REPLY_OWN', 'You cannot leave a reply on your own letter.');
  }
  if (msg.includes('INVALID_REPLY_LENGTH')) {
    return new AfterwordsError('INVALID_REPLY_LENGTH', `Replies must be ${MAX_REPLY_LENGTH} characters or fewer.`);
  }
  if (code === '23505') {
    return new AfterwordsError('ALREADY_REPLIED', 'You have already left words for this letter.');
  }
  if (code === '42P01' || code === 'PGRST205') {
    return new AfterwordsError(
      'NETWORK_ERROR',
      'The database tables were not found in Supabase. Please run supabase/schema.sql in the SQL Editor, then try again.'
    );
  }
  if (code === 'PGRST202') {
    return new AfterwordsError(
      'NETWORK_ERROR',
      'A required Supabase function is missing. Please re-run supabase/schema.sql in the SQL Editor and reload the API schema.'
    );
  }
  if (code === '42501') {
    return new AfterwordsError(
      'AUTH_FAILED',
      `Supabase denied permission (${msg || 'RLS policy or table grant'}). Re-run the updated supabase/schema.sql to refresh policies and grants.`
    );
  }
  if (code === '23503') {
    return new AfterwordsError(
      'AUTH_FAILED',
      'Your anonymous session appears stale. Please refresh the page and try again.'
    );
  }
  if (code === '23514') {
    return new AfterwordsError(
      'UNKNOWN',
      `Your letter could not pass validation (${msg || 'check constraint'}).`
    );
  }
  if (/anonymous/i.test(msg) && /disabled/i.test(msg)) {
    return new AfterwordsError(
      'AUTH_FAILED',
      'Anonymous sign-ins are disabled in Supabase. Enable them under Authentication → Providers → Anonymous Sign-Ins.'
    );
  }
  if (/invalid api key|jwt|unauthorized/i.test(msg)) {
    return new AfterwordsError(
      'AUTH_FAILED',
      `Supabase rejected the connection (${msg}). Double-check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.`
    );
  }

  const detail = [code, msg].filter(Boolean).join(': ');
  return new AfterwordsError(
    'NETWORK_ERROR',
    detail
      ? `We could not reach the sky right now (${detail}).`
      : 'We could not reach the sky right now. Please try again.'
  );
}

class SupabaseRepository implements AfterwordsRepository {
  readonly mode: DataMode = 'supabase';

  private getClient() {
    if (!supabase) {
      throw new AfterwordsError('AUTH_FAILED', 'Supabase client is not configured.');
    }
    return supabase;
  }

  async ensureSession(): Promise<string> {
    const client = this.getClient();
    const { data: existing, error: sessionError } = await client.auth.getSession();

    if (!sessionError && existing.session?.user?.id) {
      // Verify the cached session still exists in the current Supabase project
      const { data: verified, error: userError } = await client.auth.getUser();
      if (!userError && verified.user?.id) {
        return verified.user.id;
      }
      // Cached session is stale or belongs to a different project — clear it locally
      await client.auth.signOut({ scope: 'local' });
    }

    const { data, error } = await client.auth.signInAnonymously();
    if (error || !data.user) {
      console.error('[AFTERWORDS Supabase:auth]', error);
      const authMsg = error?.message ?? '';
      if (/disabled/i.test(authMsg)) {
        throw new AfterwordsError(
          'AUTH_FAILED',
          'Anonymous sign-ins are disabled in Supabase. Enable them under Authentication → Sign In / Providers → Anonymous Sign-Ins.'
        );
      }
      throw new AfterwordsError(
        'AUTH_FAILED',
        authMsg
          ? `Could not create an anonymous session (${authMsg}).`
          : 'Could not create an anonymous session. Please refresh or check your Supabase credentials.'
      );
    }
    return data.user.id;
  }

  async getSkyPlanes(): Promise<SkyPlaneSummary[]> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('get_sky_planes', { p_limit: 12 });
    if (error) throw mapSupabaseError(error, 'getSkyPlanes');
    return (data ?? []).map(
      (row: { id: string; mood: LetterMood | null; already_read_today: boolean; is_saved: boolean }) => ({
        id: row.id,
        mood: row.mood,
        alreadyReadToday: Boolean(row.already_read_today),
        isSaved: Boolean(row.is_saved),
      })
    );
  }

  async getDailyReadStatus(): Promise<DailyReadStatus> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('get_daily_read_status');
    if (error) throw mapSupabaseError(error, 'getDailyReadStatus');
    const row = Array.isArray(data) ? data[0] : data;
    return {
      readsUsed: Number(row?.reads_used ?? 0),
      dailyLimit: Number(row?.daily_limit ?? DAILY_READ_LIMIT),
      readDate: String(row?.read_date ?? getUtcDateKey()),
    };
  }

  async openLetter(letterId: string): Promise<OpenLetterResult> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('open_sky_letter', { p_letter_id: letterId });
    if (error) throw mapSupabaseError(error, 'openLetter');
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      throw new AfterwordsError('LETTER_NOT_FOUND', 'This letter could not be opened.');
    }
    return {
      letter: {
        id: row.id,
        title: row.title,
        body: row.body,
        mood: row.mood,
        createdAt: row.created_at,
        isSaved: Boolean(row.is_saved),
        hasReplied: Boolean(row.has_replied),
      },
      status: {
        readsUsed: Number(row.reads_used ?? 0),
        dailyLimit: Number(row.daily_limit ?? DAILY_READ_LIMIT),
        readDate: getUtcDateKey(),
      },
    };
  }

  async createLetter(input: CreateLetterInput): Promise<OwnedLetter> {
    const client = this.getClient();
    const userId = await this.ensureSession();
    const title = input.title?.trim() || null;
    const body = input.body.trim();

    const { data, error } = await client
      .from('letters')
      .insert({
        owner_id: userId,
        title,
        body,
        mood: input.mood ?? null,
        status: 'published',
      })
      .select('id, title, body, mood, created_at')
      .single();

    if (error || !data) throw mapSupabaseError(error, 'createLetter');

    return {
      id: data.id,
      title: data.title,
      body: data.body,
      mood: data.mood,
      createdAt: data.created_at,
      replyCount: 0,
    };
  }

  async deleteLetter(letterId: string): Promise<void> {
    const client = this.getClient();
    const userId = await this.ensureSession();
    const { error } = await client
      .from('letters')
      .update({ status: 'deleted' })
      .eq('id', letterId)
      .eq('owner_id', userId);
    if (error) throw mapSupabaseError(error, 'deleteLetter');
  }

  async getMyLetters(): Promise<OwnedLetter[]> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('get_my_letters');
    if (error) throw mapSupabaseError(error, 'getMyLetters');
    return (data ?? []).map(
      (row: {
        id: string;
        title: string | null;
        body: string;
        mood: LetterMood | null;
        created_at: string;
        reply_count: number;
      }) => ({
        id: row.id,
        title: row.title,
        body: row.body,
        mood: row.mood,
        createdAt: row.created_at,
        replyCount: Number(row.reply_count ?? 0),
      })
    );
  }

  async getMyReplies(): Promise<AnonymousReply[]> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('get_my_replies');
    if (error) throw mapSupabaseError(error, 'getMyReplies');
    return (data ?? []).map(
      (row: {
        id: string;
        letter_id: string;
        letter_title: string | null;
        body: string;
        created_at: string;
      }) => ({
        id: row.id,
        letterId: row.letter_id,
        letterTitle: row.letter_title,
        body: row.body,
        createdAt: row.created_at,
      })
    );
  }

  async submitReply(letterId: string, body: string): Promise<void> {
    const client = this.getClient();
    await this.ensureSession();
    const { error } = await client.rpc('submit_anonymous_reply', {
      p_letter_id: letterId,
      p_body: body.trim(),
    });
    if (error) throw mapSupabaseError(error, 'submitReply');
  }

  async getSavedLetters(): Promise<SavedLetterItem[]> {
    const client = this.getClient();
    await this.ensureSession();
    const { data, error } = await client.rpc('get_saved_letters');
    if (error) throw mapSupabaseError(error, 'getSavedLetters');
    return (data ?? []).map(
      (row: {
        id: string;
        title: string | null;
        body: string;
        mood: LetterMood | null;
        created_at: string;
        saved_at: string;
        has_replied: boolean;
      }) => ({
        id: row.id,
        title: row.title,
        body: row.body,
        mood: row.mood,
        createdAt: row.created_at,
        savedAt: row.saved_at,
        hasReplied: Boolean(row.has_replied),
      })
    );
  }

  async toggleSaveLetter(letterId: string, shouldSave: boolean): Promise<void> {
    const client = this.getClient();
    const userId = await this.ensureSession();
    if (shouldSave) {
      const { error } = await client
        .from('saved_letters')
        .upsert({ user_id: userId, letter_id: letterId }, { onConflict: 'user_id,letter_id' });
      if (error) throw mapSupabaseError(error, 'saveLetter');
    } else {
      const { error } = await client
        .from('saved_letters')
        .delete()
        .eq('user_id', userId)
        .eq('letter_id', letterId);
      if (error) throw mapSupabaseError(error, 'unsaveLetter');
    }
  }

  async reportContent(
    targetType: 'letter' | 'reply',
    targetId: string,
    reason: string
  ): Promise<void> {
    const client = this.getClient();
    const userId = await this.ensureSession();
    const { error } = await client.from('content_reports').insert({
      reporter_id: userId,
      target_type: targetType,
      target_id: targetId,
      reason: reason.trim().slice(0, 300),
    });
    if (error && error.code !== '23505') throw mapSupabaseError(error, 'reportContent');
  }
}

export const repository: AfterwordsRepository = isSupabaseConfigured
  ? new SupabaseRepository()
  : new DemoLocalRepository();
