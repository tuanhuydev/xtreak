import {
  Box,
  Chip,
  IconButton,
  Stack,
  SxProps,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Bell,
  Pencil,
  Trash2,
} from 'lucide-react';

import {
  DEFAULT_HABIT_COLOR,
  WEEKDAY_KEYS,
  WEEKDAY_ORDER,
} from '@/configs/constants';
import { useXtreakTranslation } from '@/hooks/useI18n';
import type { Habit } from '@/types/habit';

interface HabitRowProps {
  habit: Habit;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onEdit: () => void;
  onMove: (delta: -1 | 1) => void;
  onArchive: () => void;
  onDelete: () => void;
}

export const HabitRow = ({
  habit,
  canMoveUp,
  canMoveDown,
  onEdit,
  onMove,
  onArchive,
  onDelete,
}: HabitRowProps) => {
  const { t } = useXtreakTranslation();
  const archived = !!habit.archivedAt;
  const days = habit.schedule.daysOfWeek;
  const daysLabel =
    days.length === 0 || days.length === 7
      ? t('habits.everyDay')
      : WEEKDAY_ORDER.filter(d => days.includes(d))
          .map(d => t(`daysShort.${WEEKDAY_KEYS[d]}`))
          .join(' · ');

  return (
    <Box component='li' sx={{ ...RowSx, opacity: archived ? 0.6 : 1 }}>
      <Box
        aria-hidden
        sx={{ ...IconSx, borderColor: habit.color ?? DEFAULT_HABIT_COLOR }}
      >
        {habit.icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant='body1' noWrap sx={{ fontWeight: 500 }}>
          {habit.name}
        </Typography>
        <Stack direction='row' sx={MetaSx}>
          <span>{daysLabel}</span>
          {habit.targetPerDay > 1 && (
            <span>
              {t('habits.timesPerDay', { count: habit.targetPerDay })}
            </span>
          )}
          {habit.reminders.length > 0 && (
            <Box
              component='span'
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}
            >
              <Bell size={12} aria-hidden />
              {habit.reminders.map(r => r.time).join(', ')}
            </Box>
          )}
          {archived && (
            <Chip
              size='small'
              variant='outlined'
              label={t('habits.archived')}
            />
          )}
        </Stack>
      </Box>
      <Stack direction='row' sx={{ flexShrink: 0 }}>
        {!archived && (
          <>
            <Tooltip title={t('habits.moveUp')}>
              <span>
                <IconButton
                  aria-label={t('habits.moveUp')}
                  disabled={!canMoveUp}
                  onClick={() => onMove(-1)}
                >
                  <ArrowUp size={18} aria-hidden />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={t('habits.moveDown')}>
              <span>
                <IconButton
                  aria-label={t('habits.moveDown')}
                  disabled={!canMoveDown}
                  onClick={() => onMove(1)}
                >
                  <ArrowDown size={18} aria-hidden />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={t('common.edit')}>
              <IconButton aria-label={t('common.edit')} onClick={onEdit}>
                <Pencil size={18} aria-hidden />
              </IconButton>
            </Tooltip>
          </>
        )}
        <Tooltip title={archived ? t('habits.unarchive') : t('habits.archive')}>
          <IconButton
            aria-label={archived ? t('habits.unarchive') : t('habits.archive')}
            onClick={onArchive}
          >
            {archived ? (
              <ArchiveRestore size={18} aria-hidden />
            ) : (
              <Archive size={18} aria-hidden />
            )}
          </IconButton>
        </Tooltip>
        <Tooltip title={t('common.delete')}>
          <IconButton aria-label={t('common.delete')} onClick={onDelete}>
            <Trash2 size={18} aria-hidden />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};

// Styles
const RowSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  py: 1,
  borderBottom: '1px solid',
  borderColor: 'divider',
  '&:last-of-type': { borderBottom: 'none' },
};

const IconSx: SxProps = {
  width: 40,
  height: 40,
  flexShrink: 0,
  display: 'grid',
  placeItems: 'center',
  fontSize: 22,
  borderRadius: 2,
  border: '2px solid',
};

const MetaSx: SxProps = {
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: 1.5,
  rowGap: 0.5,
  typography: 'caption',
  color: 'text.secondary',
};
