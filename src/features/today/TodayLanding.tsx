import {
  Alert,
  Box,
  Button,
  Skeleton,
  SxProps,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';

import { useChecks, useHabits } from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import { useToday } from '@/hooks/useToday';
import { activeHabits, indexChecks } from '@/utils/checks';
import { isScheduledOn } from '@/utils/date';

import { DateSwitcher } from './components/DateSwitcher';
import { GoalsCard } from './components/GoalsCard';
import { HabitTicks } from './components/HabitTicks';
import { HourlySchedule } from './components/HourlySchedule';
import { MoodPicker } from './components/MoodPicker';
import { NoteCard } from './components/NoteCard';
import { SaveState, useReflectionDraft } from './useReflectionDraft';

export const TodayLanding = () => {
  const { t } = useXtreakTranslation();
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;

  const { draft, update, saveState, isError, refetch } =
    useReflectionDraft(date);
  const { data: habits } = useHabits();
  const { data: checks } = useChecks({ from: date, to: date });

  const todaysHabits = useMemo(
    () =>
      activeHabits(habits).filter(
        h =>
          isScheduledOn(h.schedule.daysOfWeek, date) &&
          (!h.startDate || h.startDate <= date)
      ),
    [habits, date]
  );
  const checkIndex = useMemo(() => indexChecks(checks), [checks]);

  return (
    <Box sx={PageSx}>
      <DateSwitcher
        date={date}
        today={today}
        onChange={next => setPicked(next === today ? null : next)}
        status={<SaveStatus state={saveState} />}
      />
      {isError && (
        <Alert
          severity='error'
          action={
            <Button variant='text' color='inherit' onClick={() => refetch()}>
              {t('common.retry')}
            </Button>
          }
        >
          {t('common.loadFailed')}
        </Alert>
      )}
      <Box sx={ColumnsSx}>
        <Box sx={ColumnSx}>
          {draft ? (
            <GoalsCard
              goals={draft.goals}
              onChange={goals => update({ goals })}
            />
          ) : (
            <Skeleton variant='rounded' height={160} />
          )}
          <HabitTicks
            date={date}
            habits={todaysHabits}
            checks={checkIndex}
            disabled={date > today}
          />
          {draft ? (
            <>
              <MoodPicker
                value={draft.mood}
                onChange={mood => update({ mood })}
              />
              <NoteCard
                note={draft.note}
                quote={draft.quote}
                onNoteChange={note => update({ note })}
                onQuoteChange={quote => update({ quote })}
              />
            </>
          ) : (
            <Skeleton variant='rounded' height={240} />
          )}
        </Box>
        <Box sx={ColumnSx}>
          {draft ? (
            <HourlySchedule
              schedule={draft.schedule}
              onChange={schedule => update({ schedule })}
            />
          ) : (
            <Skeleton variant='rounded' height={480} />
          )}
        </Box>
      </Box>
    </Box>
  );
};

const SaveStatus = ({ state }: { state: SaveState }) => {
  const { t } = useXtreakTranslation();
  const text =
    state === 'saving' || state === 'pending'
      ? t('common.saving')
      : state === 'saved'
        ? t('common.saved')
        : '';
  return (
    <Typography
      variant='caption'
      color={state === 'error' ? 'error' : 'text.secondary'}
      role='status'
    >
      {state === 'error' ? t('common.saveFailed') : text}
    </Typography>
  );
};

// Styles
const PageSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  p: { xs: 1.5, sm: 2, md: 2.5 },
};

const ColumnsSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: 2,
  alignItems: 'start',
  '@container (min-width: 820px)': {
    gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)',
  },
};

const ColumnSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  minWidth: 0,
};
