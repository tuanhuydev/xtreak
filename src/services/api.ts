import { AUTH_URL } from '../configs/constants';
import type {
  Habit,
  HabitCheck,
  HabitInput,
  HabitSettings,
  HabitStats,
  Reflection,
  ReflectionInput,
} from '../types/habit';
import type { ApiClient } from '../types/shell';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export interface DateRange {
  from: string;
  to: string;
}

const BASE = `${AUTH_URL}/xtreak`;

/** Every call goes through the shell's authenticated apiClient. */
async function request<T>(
  apiClient: ApiClient,
  path: string,
  method = 'GET',
  body?: unknown
): Promise<T> {
  const response = await apiClient.request(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    let message = `${method} /xtreak${path} failed`;
    try {
      const data = await response.json();
      if (data?.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : String(data.message);
      }
    } catch {
      // keep the generic message
    }
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

const rangeQuery = ({ from, to }: DateRange) =>
  `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

export const xtreakApi = {
  list: (apiClient: ApiClient, includeArchived = false) =>
    request<Habit[]>(
      apiClient,
      includeArchived ? '/habits?includeArchived=true' : '/habits'
    ),

  create: (apiClient: ApiClient, data: HabitInput) =>
    request<Habit>(apiClient, '/habits', 'POST', data),

  update: (apiClient: ApiClient, id: string, data: Partial<HabitInput>) =>
    request<Habit>(apiClient, `/habits/${id}`, 'PATCH', data),

  remove: (apiClient: ApiClient, id: string) =>
    request<Habit>(apiClient, `/habits/${id}`, 'DELETE'),

  archive: (apiClient: ApiClient, id: string, archived: boolean) =>
    request<Habit>(apiClient, `/habits/${id}/archive`, 'PATCH', { archived }),

  reorder: (apiClient: ApiClient, ids: string[]) =>
    request<Habit[]>(apiClient, '/habits/reorder', 'PATCH', { ids }),

  /** A count of 0 removes the day's check. */
  setCheck: (
    apiClient: ApiClient,
    habitId: string,
    date: string,
    count: number
  ) =>
    request<HabitCheck>(apiClient, `/habits/${habitId}/checks/${date}`, 'PUT', {
      count,
    }),

  checks: (apiClient: ApiClient, range: DateRange) =>
    request<HabitCheck[]>(apiClient, `/checks${rangeQuery(range)}`),

  stats: (apiClient: ApiClient, range: DateRange) =>
    request<HabitStats[]>(apiClient, `/stats${rangeQuery(range)}`),

  reflection: (apiClient: ApiClient, date: string) =>
    request<Reflection>(apiClient, `/reflections/${date}`),

  saveReflection: (apiClient: ApiClient, date: string, data: ReflectionInput) =>
    request<Reflection>(apiClient, `/reflections/${date}`, 'PUT', data),

  reflections: (apiClient: ApiClient, range: DateRange) =>
    request<Reflection[]>(apiClient, `/reflections${rangeQuery(range)}`),

  settings: (apiClient: ApiClient) =>
    request<HabitSettings>(apiClient, '/settings'),

  saveSettings: (apiClient: ApiClient, data: Partial<HabitSettings>) =>
    request<HabitSettings>(apiClient, '/settings', 'PUT', data),
};
