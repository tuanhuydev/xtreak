import {
  QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { DateRange, xtreakApi } from '../../services/api';
import type {
  HabitCheck,
  HabitInput,
  HabitSettings,
  ReflectionInput,
} from '../../types/habit';
import type { ApiClient, ToastService } from '../../types/shell';
import { applyCheck } from '../../utils/checks';
import { isInRange } from '../../utils/date';
import { useShellService } from '../useShellService';

export const HABITS_KEY = 'habits';
export const CHECKS_KEY = 'habit-checks';
export const STATS_KEY = 'habit-stats';
export const REFLECTION_KEY = 'habit-reflection';
export const REFLECTIONS_KEY = 'habit-reflections';
export const SETTINGS_KEY = 'habit-settings';

const useApiClient = () => useShellService<ApiClient>('apiClient');

/** Shows a mutation failure through the shell's toast, if there is one. */
const useErrorToast = () => {
  const toast = useShellService<ToastService>('toast');
  return (error: unknown) =>
    toast?.error(error instanceof Error ? error.message : String(error));
};

// ── habits ───────────────────────────────────────────────────────────────

export const useHabits = (includeArchived = false) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [HABITS_KEY, { includeArchived }],
    queryFn: () => xtreakApi.list(apiClient!, includeArchived),
    enabled: !!apiClient,
  });
};

const useHabitMutation = <TVars, TData>(
  fn: (apiClient: ApiClient, vars: TVars) => Promise<TData>
) => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (vars: TVars) => fn(apiClient!, vars),
    onError,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [HABITS_KEY] });
      queryClient.invalidateQueries({ queryKey: [STATS_KEY] });
    },
  });
};

export const useCreateHabit = () =>
  useHabitMutation((api, data: HabitInput) => xtreakApi.create(api, data));

export const useUpdateHabit = () =>
  useHabitMutation((api, { id, data }: { id: string; data: HabitInput }) =>
    xtreakApi.update(api, id, data)
  );

export const useDeleteHabit = () =>
  useHabitMutation((api, id: string) => xtreakApi.remove(api, id));

export const useArchiveHabit = () =>
  useHabitMutation((api, { id, archived }: { id: string; archived: boolean }) =>
    xtreakApi.archive(api, id, archived)
  );

export const useReorderHabits = () =>
  useHabitMutation((api, ids: string[]) => xtreakApi.reorder(api, ids));

// ── checks and stats ─────────────────────────────────────────────────────

export const useChecks = (range: DateRange) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [CHECKS_KEY, range.from, range.to],
    queryFn: () => xtreakApi.checks(apiClient!, range),
    enabled: !!apiClient,
  });
};

export const useStats = (range: DateRange) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [STATS_KEY, range.from, range.to],
    queryFn: () => xtreakApi.stats(apiClient!, range),
    enabled: !!apiClient,
  });
};

interface SetCheckVars {
  habitId: string;
  date: string;
  count: number;
}

/**
 * Optimistic: every cached check range that holds the date is patched
 * before the request, and rolled back if it fails.
 */
export const useSetCheck = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();
  const toastError = useErrorToast();

  return useMutation({
    mutationFn: ({ habitId, date, count }: SetCheckVars) =>
      xtreakApi.setCheck(apiClient!, habitId, date, count),
    onMutate: async ({ habitId, date, count }) => {
      await queryClient.cancelQueries({ queryKey: [CHECKS_KEY] });
      const snapshot = queryClient.getQueriesData<HabitCheck[]>({
        queryKey: [CHECKS_KEY],
      });
      snapshot.forEach(([key, data]) => {
        const [, from, to] = key as [string, string, string];
        if (isInRange(date, from, to)) {
          queryClient.setQueryData<HabitCheck[]>(
            key,
            applyCheck(data, habitId, date, count)
          );
        }
      });
      return { snapshot };
    },
    onError: (error, _vars, context) => {
      context?.snapshot.forEach(([key, data]: [QueryKey, unknown]) =>
        queryClient.setQueryData(key, data)
      );
      toastError(error);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [CHECKS_KEY] });
      queryClient.invalidateQueries({ queryKey: [STATS_KEY] });
    },
  });
};

// ── reflections ──────────────────────────────────────────────────────────

export const useReflection = (date: string) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [REFLECTION_KEY, date],
    queryFn: () => xtreakApi.reflection(apiClient!, date),
    enabled: !!apiClient,
    // The Today page owns its draft; don't refetch it from under the user.
    staleTime: Infinity,
  });
};

export const useReflections = (range: DateRange) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [REFLECTIONS_KEY, range.from, range.to],
    queryFn: () => xtreakApi.reflections(apiClient!, range),
    enabled: !!apiClient,
  });
};

export const useSaveReflection = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ date, data }: { date: string; data: ReflectionInput }) =>
      xtreakApi.saveReflection(apiClient!, date, data),
    onSuccess: saved => {
      queryClient.setQueryData([REFLECTION_KEY, saved.date], saved);
      queryClient.invalidateQueries({ queryKey: [REFLECTIONS_KEY] });
    },
    onError,
  });
};

// ── settings ─────────────────────────────────────────────────────────────

export const useSettings = () => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: [SETTINGS_KEY],
    queryFn: () => xtreakApi.settings(apiClient!),
    enabled: !!apiClient,
  });
};

export const useSaveSettings = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (data: Partial<HabitSettings>) =>
      xtreakApi.saveSettings(apiClient!, data),
    onSuccess: saved => {
      queryClient.setQueryData([SETTINGS_KEY], saved);
      // "Today" and stats depend on the timezone.
      queryClient.invalidateQueries({ queryKey: [STATS_KEY] });
    },
    onError,
  });
};
