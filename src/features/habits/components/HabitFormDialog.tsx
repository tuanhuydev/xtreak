import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormLabel,
  IconButton,
  Stack,
  SxProps,
  TextField,
  Typography,
} from '@mui/material';
import { Plus, X } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';

import { WeekdayPicker } from '@/components/WeekdayPicker';
import {
  HABIT_COLORS,
  HABIT_ICONS,
  MAX_REMINDERS,
  MAX_TARGET_PER_DAY,
} from '@/configs/constants';
import { useCreateHabit, useUpdateHabit } from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import type { Habit } from '@/types/habit';
import type { ToastService } from '@/types/shell';

import {
  emptyHabitForm,
  formToHabitInput,
  habitFormSchema,
  HabitFormValues,
  habitToForm,
} from '../habitSchema';

interface HabitFormDialogProps {
  open: boolean;
  /** Edit this habit; create a new one when absent. */
  habit?: Habit | null;
  onClose: () => void;
}

export const HabitFormDialog = ({
  open,
  habit,
  onClose,
}: HabitFormDialogProps) => {
  const { t } = useXtreakTranslation();
  const toast = useShellService<ToastService>('toast');
  const create = useCreateHabit();
  const update = useUpdateHabit();
  const saving = create.isPending || update.isPending;

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: emptyHabitForm(),
  });
  const reminders = useFieldArray({ control, name: 'reminders' });

  useEffect(() => {
    if (open) reset(habit ? habitToForm(habit) : emptyHabitForm());
  }, [open, habit, reset]);

  const errorText = (message?: string) =>
    message ? t(`habits.errors.${message}`) : undefined;

  const onSubmit = handleSubmit(values => {
    const data = formToHabitInput(values);
    const done = (key: string) => () => {
      toast?.success(t(key));
      onClose();
    };
    if (habit) {
      update.mutate(
        { id: habit.id, data },
        { onSuccess: done('habits.updated') }
      );
    } else {
      create.mutate(data, { onSuccess: done('habits.created') });
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
      <Box component='form' noValidate onSubmit={onSubmit}>
        <DialogTitle>
          {habit ? t('habits.edit') : t('habits.create')}
        </DialogTitle>
        <DialogContent sx={ContentSx}>
          <TextField
            label={t('habits.name')}
            placeholder={t('habits.namePlaceholder')}
            autoFocus
            fullWidth
            required
            {...register('name')}
            error={!!errors.name}
            helperText={errorText(errors.name?.message)}
            slotProps={{ htmlInput: { maxLength: 80 } }}
            sx={{ mt: 1 }}
          />

          <Controller
            control={control}
            name='icon'
            render={({ field }) => (
              <Box>
                <FormLabel component='legend' sx={LegendSx}>
                  {t('habits.icon')}
                </FormLabel>
                <Box
                  role='radiogroup'
                  aria-label={t('habits.icon')}
                  sx={SwatchesSx}
                >
                  {HABIT_ICONS.map(icon => (
                    <ButtonBase
                      key={icon}
                      role='radio'
                      aria-checked={field.value === icon}
                      aria-label={icon}
                      onClick={() => field.onChange(icon)}
                      sx={swatchSx(field.value === icon)}
                    >
                      {icon}
                    </ButtonBase>
                  ))}
                </Box>
              </Box>
            )}
          />

          <Controller
            control={control}
            name='color'
            render={({ field }) => (
              <Box>
                <FormLabel component='legend' sx={LegendSx}>
                  {t('habits.color')}
                </FormLabel>
                <Box
                  role='radiogroup'
                  aria-label={t('habits.color')}
                  sx={SwatchesSx}
                >
                  {HABIT_COLORS.map(color => (
                    <ButtonBase
                      key={color}
                      role='radio'
                      aria-checked={field.value === color}
                      aria-label={color}
                      onClick={() => field.onChange(color)}
                      sx={{
                        ...swatchSx(field.value === color),
                        bgcolor: color,
                        borderRadius: '50%',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          />

          <Controller
            control={control}
            name='daysOfWeek'
            render={({ field }) => (
              <Box>
                <FormLabel component='legend' sx={LegendSx}>
                  {t('habits.days')}
                </FormLabel>
                <WeekdayPicker
                  value={field.value}
                  onChange={field.onChange}
                  ariaLabel={t('habits.days')}
                />
              </Box>
            )}
          />

          <TextField
            type='number'
            label={t('habits.target')}
            {...register('targetPerDay', { valueAsNumber: true })}
            error={!!errors.targetPerDay}
            helperText={errorText(errors.targetPerDay?.message)}
            slotProps={{
              htmlInput: { min: 1, max: MAX_TARGET_PER_DAY, step: 1 },
            }}
            sx={{ maxWidth: 200 }}
          />

          <Box>
            <FormLabel component='legend' sx={LegendSx}>
              {t('habits.reminders')}
            </FormLabel>
            <Typography
              variant='caption'
              color='text.secondary'
              component='p'
              sx={{ mb: 1 }}
            >
              {t('habits.remindersHint')}
            </Typography>
            <Stack spacing={1}>
              {reminders.fields.map((field, index) => (
                <Stack
                  key={field.id}
                  direction='row'
                  spacing={1}
                  alignItems='flex-start'
                >
                  <TextField
                    type='time'
                    label={t('habits.reminderTime')}
                    {...register(`reminders.${index}.time`)}
                    error={!!errors.reminders?.[index]?.time}
                    helperText={errorText(
                      errors.reminders?.[index]?.time?.message
                    )}
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ width: 160 }}
                  />
                  <IconButton
                    aria-label={t('habits.removeReminder')}
                    onClick={() => reminders.remove(index)}
                  >
                    <X size={18} aria-hidden />
                  </IconButton>
                </Stack>
              ))}
              {reminders.fields.length < MAX_REMINDERS && (
                <Button
                  variant='text'
                  startIcon={<Plus size={18} aria-hidden />}
                  onClick={() => reminders.append({ time: '08:00' })}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {t('habits.addReminder')}
                </Button>
              )}
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant='text' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' disabled={saving}>
            {t('common.save')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

// Styles
const ContentSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2.5,
};

const LegendSx: SxProps = {
  typography: 'body2',
  fontWeight: 500,
  mb: 1,
  color: 'text.primary',
};

const SwatchesSx: SxProps = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 0.75,
};

const swatchSx = (selected: boolean): SxProps => ({
  width: 36,
  height: 36,
  fontSize: 20,
  borderRadius: 2,
  border: '2px solid',
  borderColor: selected ? 'primary.main' : 'divider',
  '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2 },
});
