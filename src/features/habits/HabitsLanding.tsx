import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  Paper,
  Skeleton,
  Switch,
  SxProps,
  Typography,
} from '@mui/material';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  useArchiveHabit,
  useDeleteHabit,
  useHabits,
  useReorderHabits,
} from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import type { Habit } from '@/types/habit';
import type { ToastService } from '@/types/shell';
import { activeHabits, moveId } from '@/utils/checks';
import { getStorage } from '@/utils/storage';

import { HabitFormDialog } from './components/HabitFormDialog';
import { HabitRow } from './components/HabitRow';

export const HabitsLanding = () => {
  const { t } = useXtreakTranslation();
  const toast = useShellService<ToastService>('toast');
  const [showArchived, setShowArchived] = useState(
    () => getStorage().get('showArchived') ?? false
  );
  const { data, isLoading, isError, refetch } = useHabits(true);
  const reorder = useReorderHabits();
  const archive = useArchiveHabit();
  const remove = useDeleteHabit();

  const [editing, setEditing] = useState<Habit | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Habit | null>(null);

  const active = useMemo(() => activeHabits(data), [data]);
  const archived = useMemo(
    () => (data ?? []).filter(h => h.archivedAt),
    [data]
  );

  const openForm = (habit: Habit | null) => {
    setEditing(habit);
    setFormOpen(true);
  };

  const move = (index: number, delta: -1 | 1) =>
    reorder.mutate(
      moveId(
        active.map(h => h.id),
        index,
        index + delta
      )
    );

  const toggleArchived = (checked: boolean) => {
    setShowArchived(checked);
    getStorage().set('showArchived', checked);
  };

  const rows = (list: Habit[]) =>
    list.map((habit, index) => (
      <HabitRow
        key={habit.id}
        habit={habit}
        canMoveUp={index > 0 && !reorder.isPending}
        canMoveDown={index < list.length - 1 && !reorder.isPending}
        onEdit={() => openForm(habit)}
        onMove={delta => move(index, delta)}
        onArchive={() =>
          archive.mutate({ id: habit.id, archived: !habit.archivedAt })
        }
        onDelete={() => setDeleting(habit)}
      />
    ));

  return (
    <Box sx={PageSx}>
      <Box sx={ToolbarSx}>
        <Button
          startIcon={<Plus size={18} aria-hidden />}
          onClick={() => openForm(null)}
        >
          {t('habits.add')}
        </Button>
        <FormControlLabel
          control={
            <Switch
              checked={showArchived}
              onChange={e => toggleArchived(e.target.checked)}
            />
          }
          label={t('habits.showArchived')}
        />
      </Box>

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

      {isLoading ? (
        <Skeleton variant='rounded' height={200} />
      ) : active.length === 0 && !(showArchived && archived.length) ? (
        <Paper variant='outlined' sx={EmptySx}>
          <Typography variant='h3' component='p'>
            {t('habits.empty')}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t('habits.emptyHint')}
          </Typography>
        </Paper>
      ) : (
        <Box component='ul' sx={ListSx}>
          {rows(active)}
          {showArchived && rows(archived)}
        </Box>
      )}

      <HabitFormDialog
        open={formOpen}
        habit={editing}
        onClose={() => setFormOpen(false)}
      />
      <ConfirmDialog
        open={!!deleting}
        title={t('habits.deleteTitle')}
        body={t('habits.deleteBody', { name: deleting?.name ?? '' })}
        confirmLabel={t('common.delete')}
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast?.success(t('habits.deleted'));
              setDeleting(null);
            },
          })
        }
      />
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

const ToolbarSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 1,
};

const ListSx: SxProps = { listStyle: 'none', m: 0, p: 0 };

const EmptySx: SxProps = {
  p: 4,
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: 0.5,
};
