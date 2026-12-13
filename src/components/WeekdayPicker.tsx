import { Chip, Stack } from '@mui/material';

import { WEEKDAY_KEYS, WEEKDAY_ORDER } from '@/configs/constants';
import { useXtreakTranslation } from '@/hooks/useI18n';

interface WeekdayPickerProps {
  /** JS weekdays (0 = Sunday). Empty = every day. */
  value: number[];
  onChange: (days: number[]) => void;
  ariaLabel: string;
}

export const WeekdayPicker = ({
  value,
  onChange,
  ariaLabel,
}: WeekdayPickerProps) => {
  const { t } = useXtreakTranslation();
  const everyDay = value.length === 0 || value.length === 7;

  const toggle = (day: number) => {
    // From "every day", a tap selects that day alone.
    const current = everyDay ? [] : value;
    const next = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day];
    onChange(next.length === 7 ? [] : next.sort((a, b) => a - b));
  };

  return (
    <Stack
      direction='row'
      role='group'
      aria-label={ariaLabel}
      sx={{ flexWrap: 'wrap', gap: 0.75 }}
    >
      <Chip
        size='small'
        label={t('habits.everyDay')}
        color={everyDay ? 'primary' : 'default'}
        variant={everyDay ? 'filled' : 'outlined'}
        aria-pressed={everyDay}
        onClick={() => onChange([])}
      />
      {WEEKDAY_ORDER.map(day => {
        const selected = !everyDay && value.includes(day);
        return (
          <Chip
            key={day}
            size='small'
            label={t(`daysShort.${WEEKDAY_KEYS[day]}`)}
            color={selected ? 'primary' : 'default'}
            variant={selected ? 'filled' : 'outlined'}
            aria-pressed={selected}
            onClick={() => toggle(day)}
          />
        );
      })}
    </Stack>
  );
};
