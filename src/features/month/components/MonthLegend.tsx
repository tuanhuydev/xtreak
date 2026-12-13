import { Box, SxProps, Typography } from '@mui/material';

import { DEFAULT_HABIT_COLOR } from '@/configs/constants';
import { useXtreakTranslation } from '@/hooks/useI18n';

/** Key for the grid's cell states. */
export const MonthLegend = () => {
  const { t } = useXtreakTranslation();
  const items: Array<[string, SxProps]> = [
    ['month.legendDone', { bgcolor: DEFAULT_HABIT_COLOR }],
    [
      'month.legendPartial',
      {
        bgcolor: `${DEFAULT_HABIT_COLOR}33`,
        border: `1.5px solid ${DEFAULT_HABIT_COLOR}`,
      },
    ],
    ['month.legendOpen', { border: '1.5px solid', borderColor: 'divider' }],
    ['month.notScheduled', { bgcolor: 'action.disabledBackground' }],
  ];
  return (
    <Box component='ul' sx={ListSx}>
      {items.map(([key, swatch]) => (
        <Box component='li' key={key} sx={ItemSx}>
          <Box aria-hidden sx={{ ...SwatchSx, ...swatch } as SxProps} />
          <Typography variant='caption' color='text.secondary'>
            {t(key)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

// Styles
const ListSx: SxProps = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 2,
  listStyle: 'none',
  m: 0,
  p: 0,
};

const ItemSx: SxProps = { display: 'flex', alignItems: 'center', gap: 0.75 };

const SwatchSx = { width: 14, height: 14, borderRadius: '4px', flexShrink: 0 };
