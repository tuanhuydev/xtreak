/**
 * mfex-api `/xtreak` contract. Dates are calendar days `YYYY-MM-DD` in the
 * user's timezone; weekdays follow JS (0 = Sunday … 6 = Saturday).
 */

export interface HabitReminder {
  id?: string;
  /** `HH:mm`, local to the user's timezone. */
  time: string;
  /** Empty = follow the habit's schedule. */
  daysOfWeek: number[];
}

export interface Habit {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  /** Empty = every day. */
  schedule: { daysOfWeek: number[] };
  targetPerDay: number;
  reminders: HabitReminder[];
  startDate?: string;
  archivedAt: string | null;
  order: number;
}

export interface HabitInput {
  name: string;
  icon?: string;
  color?: string;
  schedule?: { daysOfWeek: number[] };
  targetPerDay?: number;
  reminders?: HabitReminder[];
}

export interface HabitCheck {
  habitId: string;
  date: string;
  count: number;
  note?: string | null;
}

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  bestStreak: number;
  scheduled: number;
  completed: number;
  /** 0–100, over scheduled days in the range up to today. */
  completionRate: number;
}

export interface ReflectionGoal {
  text: string;
  done: boolean;
}

export interface ReflectionScheduleSlot {
  /** 6–21 */
  hour: number;
  text: string;
}

export interface Reflection {
  date: string;
  /** 1–5 */
  mood: number | null;
  note: string | null;
  goals: ReflectionGoal[];
  schedule: ReflectionScheduleSlot[];
  quote: string | null;
  updatedAt?: string | null;
}

export type ReflectionInput = Omit<Reflection, 'date' | 'updatedAt'>;

export interface HabitSettings {
  /** IANA name, e.g. Asia/Ho_Chi_Minh. */
  timezone: string;
  reflectionReminder: { enabled: boolean; time: string };
}
