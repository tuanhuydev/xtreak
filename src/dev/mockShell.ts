/**
 * Dev-only stand-in for mfex-shell: an in-memory `/xtreak` backend plus
 * console toasts. Loaded by bootstrap.tsx in standalone dev with `?mock`
 * (http://localhost:2003/?mock, or ?mock=seed for sample habits). Never part
 * of the federated `./App`.
 */
/* eslint-disable no-console */
import type {
  Habit,
  HabitCheck,
  HabitSettings,
  Reflection,
} from '../types/habit';
import type { ApiClient, ToastService } from '../types/shell';

const db = {
  habits: [] as Habit[],
  checks: [] as HabitCheck[],
  reflections: {} as Record<string, Reflection>,
  settings: {
    timezone: 'UTC',
    reflectionReminder: { enabled: false, time: '21:00' },
  } as HabitSettings,
};
let nextId = 1;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const handle = (method: string, url: URL, body: Record<string, unknown>) => {
  // /xtreak/habits[/...] maps onto the CRUD paths below; /xtreak/{checks,stats,
  // reflections,settings} keep their own.
  const path = url.pathname
    .replace(/^\/xtreak/, '')
    .replace(/^\/habits(?=\/|$)/, '');
  const from = url.searchParams.get('from') ?? '';
  const to = url.searchParams.get('to') ?? '';
  let m: RegExpMatchArray | null;

  if (path === '' && method === 'GET') {
    const all = url.searchParams.get('includeArchived') === 'true';
    return json(db.habits.filter(h => all || !h.archivedAt));
  }
  if (path === '' && method === 'POST') {
    const habit = {
      id: `h${nextId++}`,
      name: '',
      icon: null,
      color: null,
      schedule: { daysOfWeek: [] },
      targetPerDay: 1,
      reminders: [],
      startDate: '2000-01-01',
      archivedAt: null,
      order: db.habits.length,
      ...body,
    } as Habit;
    db.habits.push(habit);
    return json(habit, 201);
  }
  if (path === '/reorder') {
    (body.ids as string[]).forEach((id, order) => {
      const habit = db.habits.find(h => h.id === id);
      if (habit) habit.order = order;
    });
    return json(db.habits);
  }
  if (path === '/settings') {
    if (method === 'PUT') {
      db.settings = { ...db.settings, ...body };
    }
    return json(db.settings);
  }
  if (path === '/checks') {
    return json(db.checks.filter(c => c.date >= from && c.date <= to));
  }
  if (path === '/stats') {
    return json(
      db.habits.map(h => {
        const done = db.checks.filter(
          c =>
            c.habitId === h.id &&
            c.date >= from &&
            c.date <= to &&
            c.count >= h.targetPerDay
        ).length;
        return {
          habitId: h.id,
          currentStreak: done,
          bestStreak: done,
          scheduled: 0,
          completed: done,
          completionRate: Math.min(100, done * 10),
        };
      })
    );
  }
  if (path === '/reflections') {
    return json(
      Object.values(db.reflections).filter(r => r.date >= from && r.date <= to)
    );
  }
  if ((m = path.match(/^\/reflections\/(.+)$/))) {
    const date = m[1];
    if (method === 'PUT') {
      db.reflections[date] = {
        ...db.reflections[date],
        ...body,
        date,
      } as Reflection;
    }
    return json(
      db.reflections[date] ?? {
        date,
        mood: null,
        note: null,
        goals: [],
        schedule: [],
        quote: null,
      }
    );
  }
  if ((m = path.match(/^\/([^/]+)\/checks\/(.+)$/))) {
    const [, habitId, date] = m;
    const count = Number(body.count);
    db.checks = db.checks.filter(
      c => !(c.habitId === habitId && c.date === date)
    );
    if (count > 0) db.checks.push({ habitId, date, count });
    return json({ habitId, date, count });
  }
  if ((m = path.match(/^\/([^/]+)\/archive$/))) {
    const habit = db.habits.find(h => h.id === m![1]);
    if (!habit) return json({ message: 'Habit not found' }, 404);
    habit.archivedAt = body.archived ? new Date().toISOString() : null;
    return json(habit);
  }
  if ((m = path.match(/^\/([^/]+)$/))) {
    const index = db.habits.findIndex(h => h.id === m![1]);
    if (index < 0) return json({ message: 'Habit not found' }, 404);
    if (method === 'DELETE') return json(db.habits.splice(index, 1)[0]);
    Object.assign(db.habits[index], body);
    return json(db.habits[index]);
  }
  return json({ message: `No mock for ${method} ${url.pathname}` }, 404);
};

const apiClient: ApiClient = {
  logout: () => undefined,
  getAccessToken: () => 'mock-token',
  setAccessToken: () => undefined,
  isTokenExpired: () => false,
  request: async (input, init = {}) => {
    const url = new URL(String(input));
    const method = init.method ?? 'GET';
    const body = init.body ? JSON.parse(String(init.body)) : {};
    await new Promise(resolve => setTimeout(resolve, 150));
    return handle(method, url, body);
  },
};

const toast: ToastService = {
  notify: (message, severity = 'info') =>
    console.info(`[toast:${severity}]`, message),
  success: message => console.info('[toast:success]', message),
  error: message => console.error('[toast:error]', message),
  warning: message => console.warn('[toast:warning]', message),
  info: message => console.info('[toast:info]', message),
};

if (new URLSearchParams(window.location.search).get('mock') === 'seed') {
  const base = {
    reminders: [],
    startDate: '2000-01-01',
    archivedAt: null,
  };
  db.habits.push(
    {
      ...base,
      id: 'h-water',
      name: 'Drink water',
      icon: '💧',
      color: '#3B82A0',
      schedule: { daysOfWeek: [] },
      targetPerDay: 3,
      order: 0,
      reminders: [{ id: 'r1', time: '09:00', daysOfWeek: [] }],
    },
    {
      ...base,
      id: 'h-run',
      name: 'Run',
      icon: '🏃',
      color: '#E0865A',
      schedule: { daysOfWeek: [1, 3, 5] },
      targetPerDay: 1,
      order: 1,
    },
    {
      ...base,
      id: 'h-read',
      name: 'Read 20 pages',
      icon: '📖',
      color: '#8C7BB5',
      schedule: { daysOfWeek: [] },
      targetPerDay: 1,
      order: 2,
    }
  );
  nextId = 10;
}

const services: Record<string, unknown> = { apiClient, toast };

window.__SHELL_SERVICES__ = {
  get: <T>(name: string) => (services[name] as T) ?? null,
  has: (name: string) => name in services,
};
