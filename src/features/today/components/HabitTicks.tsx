import { Box, ButtonBase, SxProps, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';

import { SectionCard } from '@/components/SectionCard';
import { DEFAULT_HABIT_COLOR } from '@/configs/constants';
import { useSetCheck } from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import type { Habit } from '@/types/habit';
import { checkKey, CheckIndex, isDone, nextCount } from '@/utils/checks';

interface HabitTicksProps {
  date: string;
  habits: Habit[];
  checks: CheckIndex;
  /** Future days can't be ticked. */
  disabled?: boolean;
}

export const HabitTicks = ({
  date,
  habits,
  checks,
  disabled,
}: HabitTicksProps) => {
  const { t } = useXtreakTranslation();
  const setCheck = useSetCheck();

  return (
    <SectionCard title={t('today.habits')}>
      {habits.length === 0 ? (
        <Typography variant='body2' color='text.secondary'>
          {t('today.noHabitsToday')}
        </Typography>
      ) : (
        <Box sx={GridSx}>
          {habits.map(habit => {
            const count = checks.get(checkKey(habit.id, date)) ?? 0;
            const done = isDone(count, habit);
            const color = habit.color ?? DEFAULT_HABIT_COLOR;
            return (
              <ButtonBase
                key={habit.id}
                disabled={disabled}
                aria-pressed={done}
                aria-label={t('today.tickLabel', {
                  name: habit.name,
                  count,
                  target: habit.targetPerDay,
                })}
                title={disabled ? t('today.future') : undefined}
                onClick={() =>
                  setCheck.mutate({
                    habitId: habit.id,
                    date,
                    count: nextCount(count, habit.targetPerDay),
                  })
                }
                sx={tickSx(color, done, count > 0)}
              >
                <Box component='span' aria-hidden sx={{ fontSize: 22 }}>
                  {habit.icon}
                </Box>
                <Typography
                  component='span'
                  variant='body2'
                  sx={{ fontWeight: 500, textAlign: 'left', flex: 1 }}
                >
                  {habit.name}
                </Typography>
                {habit.targetPerDay > 1 && (
                  <Typography
                    component='span'
                    variant='caption'
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {count}/{habit.targetPerDay}
                  </Typography>
                )}
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </SectionCard>
  );
};

// Styles
const GridSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: 1,
};

const tickSx =
  (color: string, done: boolean, started: boolean) => (theme: Theme) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minHeight: 48,
    px: 1.5,
    borderRadius: 2,
    border: `2px solid ${started ? color : theme.palette.divider}`,
    bgcolor: done ? color : 'transparent',
    color: done ? '#FFFFFF' : theme.palette.text.primary,
    transition: 'background-color 120ms, border-color 120ms',
    '&.Mui-focusVisible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
    '&.Mui-disabled': { opacity: 0.5 },
  });
