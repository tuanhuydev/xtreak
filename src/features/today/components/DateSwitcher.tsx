import { Box, Button, IconButton, SxProps, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useXtreakTranslation } from '@/hooks/useI18n';
import { addDays, formatDate } from '@/utils/date';

interface DateSwitcherProps {
  date: string;
  today: string;
  onChange: (date: string) => void;
  /** Right-aligned status, e.g. the autosave state. */
  status?: React.ReactNode;
}

export const DateSwitcher = ({
  date,
  today,
  onChange,
  status,
}: DateSwitcherProps) => {
  const { t, locale } = useXtreakTranslation();
  return (
    <Box sx={RowSx}>
      <IconButton
        aria-label={t('today.prevDay')}
        onClick={() => onChange(addDays(date, -1))}
      >
        <ChevronLeft size={20} aria-hidden />
      </IconButton>
      <Typography
        variant='h2'
        component='p'
        aria-live='polite'
        sx={{ minWidth: 0, textAlign: 'center' }}
      >
        {formatDate(date, locale, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </Typography>
      <IconButton
        aria-label={t('today.nextDay')}
        onClick={() => onChange(addDays(date, 1))}
      >
        <ChevronRight size={20} aria-hidden />
      </IconButton>
      {date !== today && (
        <Button variant='outlined' size='small' onClick={() => onChange(today)}>
          {t('today.goToday')}
        </Button>
      )}
      <Box sx={{ ml: 'auto' }}>{status}</Box>
    </Box>
  );
};

// Styles
const RowSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 1,
};
