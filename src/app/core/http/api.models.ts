export interface Page<T> { items: T[]; page: number; size: number; totalElements: number; totalPages: number; hasNext: boolean; }
export interface User { id: string; name: string; email: string; timezone: string; dailyNewLimit: number; dailyReviewLimit: number; desiredRetention: number; createdAt: string; updatedAt: string; }
export interface AuthResponse { accessToken: string; expiresInSeconds: number; user: User; }
export interface Group { id: string; name: string; description: string | null; color: string; icon: string | null; sortOrder: number; deckCount: number; cardCount: number; dueCount: number; masteryPercent: number; createdAt: string; updatedAt: string; }
export interface GroupDetail extends Group { masteredCount: number; decks: Deck[]; progress: { currentStreak: number; longestStreak: number; studiedToday: boolean; reviewsLast7Days: number; accuracyPercentLast7Days: number; totalDurationMsLast7Days: number; totalReviews: number; }; }
export interface GroupInput { name: string; description: string | null; color: string | null; icon: string | null; sortOrder: number | null; }
export interface Deck { id: string; groupId: string; name: string; description: string | null; sortOrder: number; totalCards: number; dueCount: number; learningCount: number; masteredCount: number; masteryPercent: number; createdAt: string; updatedAt: string; }
export interface DeckDetail extends Deck { newCount: number; reviewCount: number; relearningCount: number; suspendedCount: number; }
export interface DeckInput { name: string; description: string | null; sortOrder: number | null; groupId?: string; }
export type CardType = 'FLASHCARD' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_BLANK' | 'IMAGE' | 'AUDIO';
export type InitialDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type SrsState = 'NEW' | 'LEARNING' | 'REVIEW' | 'RELEARNING';
export interface Srs { state: SrsState; mastered: boolean; difficult: boolean; stability: number; difficulty: number; elapsedDays: number; scheduledDays: number; reps: number; lapses: number; lastReviewAt: string | null; nextReviewAt: string; }
export interface CardInput { front: string; back: string; explanation: string | null; type: CardType; initialDifficulty: InitialDifficulty | null; tags: string[]; sourceId: string | null; sourceReference: string | null; metadata: Record<string, unknown>; suspended: boolean; }
export interface Card extends CardInput { id: string; deckId: string; srs: Srs; createdAt: string; updatedAt: string; }
export interface ReviewItem { id: string; sessionId: string | null; rating: number; ratingLabel: string; reviewDurationMs: number; previousState: string; newState: string; previousStability: number; newStability: number; previousDifficulty: number; newDifficulty: number; previousIntervalDays: number; newIntervalDays: number; reviewedAt: string; }
export interface CardDetail extends Card { reviewSummary: { totalReviews: number; passedReviews: number; failedReviews: number; lastReviewedAt: string | null; lastRating: number | null; recentReviews: ReviewItem[]; }; }
export interface Dashboard { userName: string; dueCardsCount: number; overdueCount: number; dueSoonCount: number; newCardsCount: number; estimatedMinutes: number; weeklyDeltaPercent: number; streak: { current: number; longest: number; studiedToday: boolean; weekDays: { date: string; dayOfWeek: string; studied: boolean; reviewsCount: number; }[]; }; recentGroups: { id: string; name: string; color: string; icon: string | null; deckCount: number; cardCount: number; dueCount: number; masteryPercent: number; }[]; }
export interface Overview { retentionRate: number; totalCards: number; studiedCards: number; masteredCards: number; difficultCards: number; forgottenCards: number; totalStudyTimeMs: number; currentStreak: number; longestStreak: number; }
export interface Subject { groupId: string; groupName: string; color: string; icon: string | null; totalCards: number; dueCount: number; masteredCount: number; difficultCount: number; masteryPercent: number; totalReviews: number; passedReviews: number; retentionRate: number; decks: { deckId: string; deckName: string; totalCards: number; dueCount: number; masteryPercent: number; retentionRate: number; }[]; }
export interface Activity { date: string; reviewsCount: number; passedCount: number; failedCount: number; durationMs: number; }
export type StudyMode = 'STUDY_NOW' | 'GROUP' | 'DECK' | 'FILTERED';
export type Rating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';
export interface QueuePreview { mode: StudyMode; overdue: number; dueSoon: number; newCards: number; scheduled: number; total: number; presets: { SHORT: number; MEDIUM: number; GOOD: number; IDEAL: number; }; dailyQuotaApplied: boolean; remainingNewQuota: number | null; remainingReviewQuota: number | null; rawTotal: number; }
export interface QueuedCard { cardId: string; deckId: string; type: CardType; front: string; back: string; explanation: string | null; initialDifficulty: InitialDifficulty | null; metadata: Record<string, unknown>; tags: string[]; srs: Srs; bucket: 'OVERDUE' | 'DUE_SOON' | 'NEW' | 'SCHEDULED'; preview: Record<string, unknown>; }
export interface StartedSession { sessionId: string; mode: StudyMode; sizePreset: string; targetCount: number; startedAt: string; filterSnapshot: Record<string, unknown>; cards: QueuedCard[]; }
/** Contrato proposto para retomar sessões entre abas e dispositivos. */
export interface ResumableSession { start: StartedSession; nextIndex: number; }
export interface SessionSummary { sessionId: string; mode: StudyMode; sizePreset: string | null; targetCount: number; studiedCount: number; estimatedRetentionPercent: number; easyCount: number; goodCount: number; hardCount: number; againCount: number; totalDurationMs: number; startedAt: string; finishedAt: string | null; currentStreak: number; }
export interface ReviewResult { reviewId: string; cardId: string; rating: Rating; nextReviewAt: string; newState: SrsState; mastered: boolean; }
export interface SearchResult { query: string; cards: Page<{ id: string; deckId: string; deckName: string; groupName: string; front: string; back: string; tags: string[]; }>; decks: { id: string; name: string; groupName: string; totalCards: number; }[]; groups: { id: string; name: string; deckCount: number; }[]; }
export interface Tag { id: string; name: string; cardCount: number; createdAt: string; }
