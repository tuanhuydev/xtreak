import { Box, ButtonBase, SxProps, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { Flame } from 'lucide-react';

import { MOOD_COLORS, MoodFace } from '@/components/MoodFace';
import { DEFAULT_HABIT_COLOR, WEEKDAY_KEYS } from '@/configs/constants';
import { useSetCheck } from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import type { Habit, HabitStats } from '@/types/habit';
import { checkKey, CheckIndex, isDone, nextCount } from '@/utils/checks';
import { dayOfWeek, formatDate, isScheduledOn } from '@/utils/date';

interface MonthGridProps {
  days: string[];
  today: string;
  habits: Habit[];
  checks: CheckIndex;
  stats: Map<string, HabitStats>;
  moods: Map<string, number>;
}

const CELL = 24;

/** Habits × days, like the paper planner's monthly page. */
export const MonthGrid = ({
  days,
  today,
  habits,
  checks,
  stats,
  moods,
}: MonthGridProps) => {
  const { t, locale } = useXtreakTranslation();
  const setCheck = useSetCheck();
  const columns = `180px repeat(${days.length}, ${CELL}px) 60px 48px`;

  return (
    <Box sx={ScrollSx}>
      <Box
        role='table'
        aria-label={t('tabs.month')}
        sx={{ minWidth: 'max-content' }}
      >
        {/* Header: day numbers and weekday initials */}
        <Box role='row' sx={{ ...RowSx, gridTemplateColumns: columns }}>
          <Box role='columnheader' sx={StickySx}>
            <Typography variant='overline'>{t('month.habit')}</Typography>
          </Box>
          {days.map(day => {
            const weekend = [0, 6].includes(dayOfWeek(day));
            return (
              <Box
                role='columnheader'
                key={day}
                aria-label={formatDate(day, locale, {
                  weekday: 'long',
                  day: 'numeric',
                })}
                sx={dayHeadSx(day === today, weekend)}
              >
                <span aria-hidden>
                  {t(`daysShort.${WEEKDAY_KEYS[dayOfWeek(day)]}`).slice(0, 2)}
                </span>
                <span aria-hidden>{Number(day.slice(8))}</span>
              </Box>
            );
          })}
          <Box role='columnheader' sx={StatHeadSx}>
            {t('month.streak')}
          </Box>
          <Box role='columnheader' sx={StatHeadSx}>
            %
          </Box>
        </Box>

        {habits.map(habit => {
          const color = habit.color ?? DEFAULT_HABIT_COLOR;
          const stat = stats.get(habit.id);
          return (
            <Box
              role='row'
              key={habit.id}
              sx={{ ...RowSx, gridTemplateColumns: columns }}
            >
              <Box role='rowheader' sx={{ ...StickySx, ...NameSx }}>
                <span aria-hidden>{habit.icon}</span>
                <Typography variant='body2' noWrap sx={{ fontWeight: 500 }}>
                  {habit.name}
                </Typography>
              </Box>
              {days.map(day => {
                const count = checks.get(checkKey(habit.id, day)) ?? 0;
                const scheduled =
                  isScheduledOn(habit.schedule.daysOfWeek, day) &&
                  (!habit.startDate || habit.startDate <= day);
                const future = day > today;
                const label = t('month.cellLabel', {
                  name: habit.name,
                  date: formatDate(day, locale, {
                    day: 'numeric',
                    month: 'short',
                  }),
                  count,
                  target: habit.targetPerDay,
                });
                return (
                  <Box role='cell' key={day} sx={CellWrapSx}>
                    <ButtonBase
                      disabled={!scheduled || future}
                      aria-pressed={isDone(count, habit)}
                      aria-label={
                        scheduled
                          ? label
                          : `${label} (${t('month.notScheduled')})`
                      }
                      onClick={() =>
                        setCheck.mutate({
                          habitId: habit.id,
                          date: day,
                          count: nextCount(count, habit.targetPerDay),
                        })
                      }
                      sx={cellSx(
                        color,
                        count,
                        habit.targetPerDay,
                        scheduled,
                        day === today
                      )}
                    >
                      {habit.targetPerDay > 1 &&
                      count > 0 &&
                      count < habit.targetPerDay
                        ? count
                        : null}
                    </ButtonBase>
                  </Box>
                );
              })}
              <Box role='cell' sx={StatSx}>
                <Box
                  component='span'
                  sx={{
                    display: 'flex',
                    color: stat?.currentStreak
                      ? 'warning.main'
                      : 'text.disabled',
                  }}
                >
                  <Flame size={14} aria-hidden />
                </Box>
                <Box
                  component='span'
                  title={t('month.best', { count: stat?.bestStreak ?? 0 })}
                >
                  {stat?.currentStreak ?? '–'}
                </Box>
              </Box>
              <Box role='cell' sx={StatSx}>
                {stat ? `${stat.completionRate}%` : '–'}
              </Box>
            </Box>
          );
        })}

        {/* Mood row */}
        <Box
          role='row'
          sx={{ ...RowSx, ...MoodRowSx, gridTemplateColumns: columns }}
        >
          <Box role='rowheader' sx={StickySx}>
            <Typography variant='overline'>{t('month.mood')}</Typography>
          </Box>
          {days.map(day => {
            const mood = moods.get(day);
            return (
              <Box role='cell' key={day} sx={CellWrapSx}>
                {mood ? (
                  <MoodFace
                    mood={mood}
                    title={t(`mood.${mood}`)}
                    size={20}
                    color={MOOD_COLORS[mood]}
                  />
                ) : null}
              </Box>
            );
          })}
          <Box role='cell' />
          <Box role='cell' />
        </Box>
      </Box>
    </Box>
  );
};

// Styles
const ScrollSx: SxProps<Theme> = {
  overflowX: 'auto',
  // Native scrollbar follows light/dark.
  colorScheme: theme => theme.palette.mode,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
};

const RowSx = {
  display: 'grid',
  alignItems: 'center',
  columnGap: '2px',
  minHeight: 40,
  borderBottom: '1px solid',
  borderColor: 'divider',
};

const MoodRowSx = { borderBottom: 'none', minHeight: 44 };

const StickySx = {
  position: 'sticky',
  left: 0,
  zIndex: 1,
  bgcolor: 'background.paper',
  px: 1.5,
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  borderRight: '1px solid',
  borderColor: 'divider',
};

const NameSx = { gap: 1, minWidth: 0 };

const CellWrapSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const StatHeadSx: SxProps = {
  typography: 'caption',
  color: 'text.secondary',
  textAlign: 'center',
};

const StatSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.25,
  typography: 'body2',
  fontVariantNumeric: 'tabular-nums',
};

const dayHeadSx = (isToday: boolean, weekend: boolean) => (theme: Theme) => ({
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  py: 0.5,
  fontSize: 11,
  lineHeight: 1.2,
  fontVariantNumeric: 'tabular-nums',
  borderRadius: 1,
  color: isToday
    ? theme.palette.primary.contrastText
    : weekend
      ? theme.palette.text.primary
      : theme.palette.text.secondary,
  bgcolor: isToday ? theme.palette.primary.main : 'transparent',
  fontWeight: isToday || weekend ? 600 : 400,
});

const cellSx =
  (
    color: string,
    count: number,
    target: number,
    scheduled: boolean,
    isToday: boolean
  ) =>
  (theme: Theme) => {
    const done = count >= Math.max(1, target);
    const partial = count > 0 && !done;
    return {
      width: CELL - 4,
      height: CELL - 4,
      borderRadius: '6px',
      fontSize: 11,
      fontWeight: 600,
      color: theme.palette.text.primary,
      border: `1.5px solid ${
        !scheduled
          ? 'transparent'
          : done || partial
            ? color
            : isToday
              ? theme.palette.text.secondary
              : theme.palette.divider
      }`,
      bgcolor: done
        ? color
        : !scheduled
          ? theme.palette.action.disabledBackground
          : partial
            ? `${color}33`
            : 'transparent',
      '&:hover': scheduled ? { borderColor: color } : undefined,
      '&.Mui-disabled': { opacity: scheduled ? 0.45 : 1 },
      '&.Mui-focusVisible': {
        outline: `2px solid ${theme.palette.primary.main}`,
        outlineOffset: 1,
      },
    };
  };
