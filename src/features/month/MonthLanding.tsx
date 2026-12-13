import {
  Alert,
  Box,
  Button,
  Skeleton,
  SxProps,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';

import {
  useChecks,
  useHabits,
  useReflections,
  useStats,
} from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import { useToday } from '@/hooks/useToday';
import { activeHabits, indexChecks } from '@/utils/checks';
import { monthDays, monthOf, monthRange } from '@/utils/date';

import { MonthGrid } from './components/MonthGrid';
import { MonthLegend } from './components/MonthLegend';
import { MonthPicker } from './components/MonthPicker';

export const MonthLanding = () => {
  const { t } = useXtreakTranslation();
  const today = useToday();
  const current = monthOf(today);
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? current;
  const range = useMemo(() => monthRange(month), [month]);

  const habitsQuery = useHabits();
  const checksQuery = useChecks(range);
  const { data: stats } = useStats(range);
  const { data: reflections } = useReflections(range);

  const habits = useMemo(
    () => activeHabits(habitsQuery.data),
    [habitsQuery.data]
  );
  const checks = useMemo(
    () => indexChecks(checksQuery.data),
    [checksQuery.data]
  );
  const statsById = useMemo(
    () => new Map((stats ?? []).map(s => [s.habitId, s])),
    [stats]
  );
  const moods = useMemo(
    () =>
      new Map(
        (reflections ?? [])
          .filter(r => r.mood)
          .map(r => [r.date, r.mood as number])
      ),
    [reflections]
  );

  const isError = habitsQuery.isError || checksQuery.isError;

  return (
    <Box sx={PageSx}>
      <MonthPicker
        month={month}
        current={current}
        onChange={next => setPicked(next === current ? null : next)}
      />
      {isError && (
        <Alert
          severity='error'
          action={
            <Button
              variant='text'
              color='inherit'
              onClick={() => {
                habitsQuery.refetch();
                checksQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        >
          {t('common.loadFailed')}
        </Alert>
      )}
      {habitsQuery.isLoading ? (
        <Skeleton variant='rounded' height={240} />
      ) : habits.length === 0 ? (
        <Typography color='text.secondary'>{t('month.noHabits')}</Typography>
      ) : (
        <MonthGrid
          days={monthDays(month)}
          today={today}
          habits={habits}
          checks={checks}
          stats={statsById}
          moods={moods}
        />
      )}
      {habits.length > 0 && <MonthLegend />}
    </Box>
  );
};

// Styles
const PageSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  p: { xs: 1.5, sm: 2, md: 2.5 },
};
