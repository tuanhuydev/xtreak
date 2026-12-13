import { Box, InputBase, SxProps, TextField } from '@mui/material';
import { Quote } from 'lucide-react';

import { SectionCard } from '@/components/SectionCard';
import { useXtreakTranslation } from '@/hooks/useI18n';

interface NoteCardProps {
  note: string;
  quote: string;
  onNoteChange: (note: string) => void;
  onQuoteChange: (quote: string) => void;
}

export const NoteCard = ({
  note,
  quote,
  onNoteChange,
  onQuoteChange,
}: NoteCardProps) => {
  const { t } = useXtreakTranslation();
  return (
    <>
      <SectionCard title={t('today.note')}>
        <TextField
          multiline
          minRows={4}
          fullWidth
          value={note}
          placeholder={t('today.notePlaceholder')}
          onChange={e => onNoteChange(e.target.value)}
          slotProps={{
            htmlInput: { maxLength: 5000, 'aria-label': t('today.note') },
          }}
        />
      </SectionCard>
      <SectionCard title={t('today.quote')}>
        <Box sx={QuoteSx}>
          <Box
            component='span'
            sx={{ color: 'text.secondary', display: 'flex', pt: 0.5 }}
          >
            <Quote size={18} aria-hidden />
          </Box>
          <InputBase
            fullWidth
            multiline
            value={quote}
            placeholder={t('today.quotePlaceholder')}
            onChange={e => onQuoteChange(e.target.value)}
            inputProps={{ maxLength: 500, 'aria-label': t('today.quote') }}
            sx={{ fontStyle: 'italic' }}
          />
        </Box>
      </SectionCard>
    </>
  );
};

// Styles
const QuoteSx: SxProps = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 1,
};
