import { Box, Checkbox, InputBase, SxProps } from '@mui/material';
import { Square, SquareCheck } from 'lucide-react';

import { SectionCard } from '@/components/SectionCard';
import { useXtreakTranslation } from '@/hooks/useI18n';
import type { ReflectionGoal } from '@/types/habit';

interface GoalsCardProps {
  goals: ReflectionGoal[];
  onChange: (goals: ReflectionGoal[]) => void;
}

export const GoalsCard = ({ goals, onChange }: GoalsCardProps) => {
  const { t } = useXtreakTranslation();
  const set = (index: number, patch: Partial<ReflectionGoal>) =>
    onChange(goals.map((g, i) => (i === index ? { ...g, ...patch } : g)));

  return (
    <SectionCard title={t('today.goals')}>
      <Box component='ol' sx={ListSx}>
        {goals.map((goal, index) => (
          <Box component='li' key={index} sx={ItemSx}>
            <Checkbox
              checked={goal.done}
              icon={<Square size={20} aria-hidden />}
              checkedIcon={<SquareCheck size={20} aria-hidden />}
              disabled={!goal.text.trim()}
              onChange={e => set(index, { done: e.target.checked })}
              slotProps={{
                input: {
                  'aria-label': t('today.goalDone', { n: index + 1 }),
                },
              }}
            />
            <InputBase
              fullWidth
              value={goal.text}
              placeholder={t('today.goalPlaceholder', { n: index + 1 })}
              onChange={e => set(index, { text: e.target.value })}
              inputProps={{
                maxLength: 200,
                'aria-label': t('today.goalPlaceholder', { n: index + 1 }),
              }}
              sx={{
                textDecoration: goal.done ? 'line-through' : 'none',
                color: goal.done ? 'text.secondary' : 'text.primary',
              }}
            />
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
};

// Styles
const ListSx: SxProps = { listStyle: 'none', m: 0, p: 0 };

const ItemSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.5,
  borderBottom: '1px dashed',
  borderColor: 'divider',
  '&:last-of-type': { borderBottom: 'none' },
};
