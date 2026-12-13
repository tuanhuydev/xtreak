import { zodResolver } from '@hookform/resolvers/zod';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormLabel,
  Switch,
  SxProps,
  TextField,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useSaveSettings, useSettings } from '@/hooks/api/useHabits';
import { useXtreakTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import type { ToastService } from '@/types/shell';
import { browserTimeZone } from '@/utils/date';

import {
  formToSettings,
  settingsSchema,
  SettingsFormValues,
  settingsToForm,
  timeZoneOptions,
} from './settingsSchema';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsDialog = ({ open, onClose }: SettingsDialogProps) => {
  const { t } = useXtreakTranslation();
  const toast = useShellService<ToastService>('toast');
  const { data: settings } = useSettings();
  const save = useSaveSettings();
  const deviceZone = browserTimeZone();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settingsToForm(settings),
  });
  const timezone = useWatch({ control, name: 'timezone' });
  const reminderEnabled = useWatch({ control, name: 'reminderEnabled' });
  const zones = useMemo(() => timeZoneOptions(timezone), [timezone]);

  useEffect(() => {
    if (open) reset(settingsToForm(settings));
  }, [open, settings, reset]);

  const onSubmit = handleSubmit(values =>
    save.mutate(formToSettings(values), {
      onSuccess: () => {
        toast?.success(t('settings.saved'));
        onClose();
      },
    })
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='xs'>
      <Box component='form' noValidate onSubmit={onSubmit}>
        <DialogTitle>{t('settings.title')}</DialogTitle>
        <DialogContent sx={ContentSx}>
          <Controller
            control={control}
            name='timezone'
            render={({ field }) => (
              <Autocomplete
                options={zones}
                value={field.value}
                disableClearable
                popupIcon={<ChevronDown size={18} aria-hidden />}
                onChange={(_, value) => field.onChange(value)}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t('settings.timezone')}
                    error={!!errors.timezone}
                    helperText={
                      errors.timezone
                        ? t('settings.timezoneRequired')
                        : t('settings.timezoneHint')
                    }
                  />
                )}
                sx={{ mt: 1 }}
              />
            )}
          />
          {timezone !== deviceZone && (
            <Button
              variant='text'
              size='small'
              onClick={() =>
                setValue('timezone', deviceZone, { shouldDirty: true })
              }
              sx={{ alignSelf: 'flex-start', mt: -1.5 }}
            >
              {t('settings.useDevice', { tz: deviceZone })}
            </Button>
          )}

          <Box>
            <FormLabel component='legend' sx={LegendSx}>
              {t('settings.reflectionReminder')}
            </FormLabel>
            <Controller
              control={control}
              name='reminderEnabled'
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={e => field.onChange(e.target.checked)}
                    />
                  }
                  label={t('settings.reminderEnabled')}
                />
              )}
            />
            <TextField
              type='time'
              label={t('settings.reminderTime')}
              disabled={!reminderEnabled}
              {...register('reminderTime')}
              error={!!errors.reminderTime}
              helperText={
                errors.reminderTime ? t('habits.errors.time') : undefined
              }
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ mt: 1.5, width: 160, display: 'flex' }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant='text' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' disabled={save.isPending}>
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
  color: 'text.primary',
};
