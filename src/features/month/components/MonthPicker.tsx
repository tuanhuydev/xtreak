import { Box, Button, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useXtreakTranslation } from '@/hooks/useI18n';
import { addMonths, formatDate } from '@/utils/date';

interface MonthPickerProps {
  /** `YYYY-MM` */
  month: string;
  current: string;
  onChange: (month: string) => void;
}

export const MonthPicker = ({ month, current, onChange }: MonthPickerProps) => {
  const { t, locale } = useXtreakTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <IconButton
        aria-label={t('month.prevMonth')}
        onClick={() => onChange(addMonths(month, -1))}
      >
        <ChevronLeft size={20} aria-hidden />
      </IconButton>
      <Typography
        variant='h2'
        component='p'
        aria-live='polite'
        sx={{ minWidth: 150, textAlign: 'center', textTransform: 'capitalize' }}
      >
        {formatDate(`${month}-01`, locale, { month: 'long', year: 'numeric' })}
      </Typography>
      <IconButton
        aria-label={t('month.nextMonth')}
        onClick={() => onChange(addMonths(month, 1))}
      >
        <ChevronRight size={20} aria-hidden />
      </IconButton>
      {month !== current && (
        <Button
          variant='outlined'
          size='small'
          onClick={() => onChange(current)}
        >
          {t('month.thisMonth')}
        </Button>
      )}
    </Box>
  );
};
