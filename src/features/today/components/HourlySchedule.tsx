import { Box, InputBase, SxProps, Typography } from '@mui/material';

import { SectionCard } from '@/components/SectionCard';
import { SCHEDULE_HOURS } from '@/configs/constants';
import { useXtreakTranslation } from '@/hooks/useI18n';

interface HourlyScheduleProps {
  schedule: Record<number, string>;
  onChange: (schedule: Record<number, string>) => void;
}

const label = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

export const HourlySchedule = ({ schedule, onChange }: HourlyScheduleProps) => {
  const { t } = useXtreakTranslation();
  return (
    <SectionCard title={t('today.schedule')}>
      <Box component='ol' sx={ListSx}>
        {SCHEDULE_HOURS.map(hour => (
          <Box component='li' key={hour} sx={RowSx}>
            <Typography
              component='label'
              htmlFor={`habit-hour-${hour}`}
              variant='caption'
              sx={HourSx}
            >
              {label(hour)}
            </Typography>
            <InputBase
              id={`habit-hour-${hour}`}
              fullWidth
              value={schedule[hour] ?? ''}
              onChange={e => onChange({ ...schedule, [hour]: e.target.value })}
              inputProps={{ maxLength: 200 }}
            />
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
};

// Styles
const ListSx: SxProps = { listStyle: 'none', m: 0, p: 0 };

const RowSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  minHeight: 36,
  borderBottom: '1px solid',
  borderColor: 'divider',
  '&:last-of-type': { borderBottom: 'none' },
};

const HourSx: SxProps = {
  width: 44,
  flexShrink: 0,
  color: 'text.secondary',
  fontVariantNumeric: 'tabular-nums',
};
