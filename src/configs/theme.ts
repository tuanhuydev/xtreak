import { createTheme, Theme } from '@mui/material/styles';

// Mirrors the shell's design system: the --ds-slate-* tokens and the primary of
// its MUI theme (mfex-shell theme.css and CustomThemeProvider). Copied as hex
// because MUI cannot do colour maths on CSS variables.
// Only theme.ts reads these directly. Components use the
// standard palette keys.
export const neutral = {
  0: '#FFFFFF',
  50: '#F4F6F9', // page background
  100: '#E8ECF1', // wash, gridlines, idle fills
  200: '#D3DAE3', // borders and dividers
  400: '#8595A8', // decorative only, fails text contrast
  500: '#5E7085', // large decorative text only
  600: '#5E7085', // muted text, inactive tabs
  700: '#344253', // secondary text
  900: '#1A2733', // text
};

// Wash (idle fills, chip backgrounds) and muted text for either mode; use as
// sx values, e.g. `bgcolor: washBg`.
export const washBg = (theme: Theme) =>
  theme.palette.mode === 'light' ? neutral[100] : '#1F313D';
export const mutedText = (theme: Theme) =>
  theme.palette.mode === 'light' ? neutral[600] : theme.palette.text.secondary;

export const tabularNums = { fontVariantNumeric: 'tabular-nums' } as const;

// Touch layouts (tablet and phone) get a larger type scale and tap targets.
export const TOUCH = '@media (max-width: 899.95px)';
export const PHONE = '@media (max-width: 599.95px)';

const createXtreakTheme = (mode: 'light' | 'dark'): Theme => {
  const isLight = mode === 'light';
  const divider = isLight ? neutral[200] : '#2B3C47';

  return createTheme({
    palette: {
      mode,
      primary: isLight
        ? {
            main: '#172733',
            light: '#45525B',
            dark: '#101B23',
            contrastText: '#FFFFFF',
          }
        : {
            main: '#E1E5E8',
            light: '#FFFFFF',
            dark: '#C5CCD2',
            contrastText: neutral[900],
          },
      secondary: {
        main: neutral[600],
        contrastText: '#FFFFFF',
      },
      // Dark variants are lighter so text and chart series keep contrast on
      // the dark paper (mirrors the shell's dark --ds-* tokens).
      success: { main: isLight ? '#0E6638' : '#4FBF85' },
      error: isLight
        ? { main: '#C42C32', dark: '#A02127' }
        : { main: '#F5858A', dark: '#C42C32' },
      info: { main: isLight ? '#1E459C' : '#7FA2EE' },
      // Dark text: white on amber is only 3.2:1.
      warning: { main: '#D97706', contrastText: neutral[900] },
      divider,
      background: isLight
        ? { default: neutral[50], paper: neutral[0] }
        : { default: '#0F1A22', paper: '#172733' },
      text: isLight
        ? { primary: neutral[900], secondary: neutral[700] }
        : { primary: '#FFFFFF', secondary: '#B0BEC5' },
    },
    shape: { borderRadius: 8 },
    typography: {
      // The host sets the font. Without this MUI falls back to Roboto.
      fontFamily: 'inherit',
      // Sizes and line heights follow the Figma MFEX text styles:
      // display 115%, body 150%, label 130%.
      h1: {
        fontSize: 28,
        lineHeight: 1.15,
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      h2: { fontSize: 18, lineHeight: 1.5, fontWeight: 600 },
      h3: { fontSize: 15, lineHeight: 1.5, fontWeight: 600 },
      // Defined explicitly: MUI's defaults (24/20px) are off the scale.
      h5: { fontSize: 22, lineHeight: 1.15, fontWeight: 600 },
      h6: { fontSize: 18, lineHeight: 1.5, fontWeight: 600 },
      body1: { fontSize: 15, lineHeight: 1.5, fontWeight: 400 },
      body2: { fontSize: 13, lineHeight: 1.5, fontWeight: 400 },
      caption: { fontSize: 12, lineHeight: 1.3, fontWeight: 500 },
      button: { fontSize: 13 },
      overline: {
        fontSize: 12,
        lineHeight: 1.3,
        fontWeight: 500,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      },
    },
    components: {
      // The shell turns ripples off app-wide.
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      // Responsive scale lives here, not in typography: x-charts copies
      // theme.typography into inline styles, which cannot hold media queries.
      MuiTypography: {
        styleOverrides: {
          root: ({ ownerState }) => {
            // h2, h3, h5, h6 and body1 hold one size at every width.
            const scale: Record<string, Record<string, unknown>> = {
              h1: { [PHONE]: { fontSize: 22 } },
              overline: { [TOUCH]: { fontSize: 13 } },
              body2: { [TOUCH]: { fontSize: 15 } },
              caption: { [TOUCH]: { fontSize: 13 } },
            };
            return scale[ownerState.variant as string] ?? {};
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          // Dark mode: MUI lightens raised Paper (dialogs, menus) with a white
          // overlay, so a dialog no longer matches its own sticky footer or
          // the shell's dialogs. Keep every Paper the same flat surface.
          root: { backgroundImage: 'none' },
          outlined: ({ theme }) => ({
            border: `1px solid ${theme.palette.divider}`,
            // Matches the shell's card radius.
            borderRadius: 16,
          }),
        },
      },
      MuiChip: {
        styleOverrides: {
          root: ({ theme }) => ({
            fontWeight: 500,
            '&.MuiChip-sizeSmall': {
              height: 32,
              fontSize: 12,
              borderRadius: 999,
              [TOUCH]: { height: 40, fontSize: 13, paddingInline: 4 },
            },
            '&.MuiChip-outlined': {
              borderColor: theme.palette.divider,
              color: theme.palette.text.secondary,
            },
            // Amber text on white is 3.2:1; use a darker amber in light mode.
            '&.MuiChip-outlinedWarning': {
              borderColor: theme.palette.warning.main,
              color:
                theme.palette.mode === 'light'
                  ? '#B45309'
                  : theme.palette.warning.main,
            },
            '&.MuiChip-filledPrimary': {
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
            },
            '&.MuiChip-filledPrimary:hover': {
              backgroundColor: theme.palette.primary.light,
            },
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }),
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: ({ theme }) => ({
            minHeight: 40,
            borderRadius: 8,
            // 16px on touch is off the scale on purpose: iOS zooms below it.
            [TOUCH]: { minHeight: 48, fontSize: 16 },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.divider,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.primary.main,
              borderWidth: 1,
            },
          }),
        },
      },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'small' },
      },
      MuiButton: {
        defaultProps: { variant: 'contained', disableElevation: true },
        styleOverrides: {
          root: {
            textTransform: 'none',
            minHeight: 40,
            borderRadius: 8,
            fontWeight: 500,
            [TOUCH]: { minHeight: 48, fontSize: 15 },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: { minHeight: 0 },
          indicator: { display: 'none' },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: ({ theme }) => ({
            position: 'relative',
            minHeight: 0,
            minWidth: 0,
            padding: '12px',
            textTransform: 'none',
            fontSize: 15,
            lineHeight: 1.5,
            fontWeight: 500,
            color: isLight ? neutral[600] : theme.palette.text.secondary,
            gap: 8,
            [TOUCH]: { minHeight: 48 },
            [PHONE]: { padding: '12px 8px' },
            '& .MuiTab-iconWrapper': { marginRight: 0, marginBottom: 0 },
            '&:hover': { color: theme.palette.text.primary },
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: -2,
              borderRadius: 4,
            },
            '&.Mui-selected': {
              color: theme.palette.primary.main,
              '&::after': {
                content: '""',
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 0,
                height: 3,
                borderRadius: '3px 3px 0 0',
                backgroundColor: theme.palette.primary.main,
              },
            },
          }),
        },
      },
    },
  });
};

export const xtreakTheme = createXtreakTheme('light');
export const xtreakDarkTheme = createXtreakTheme('dark');

export default xtreakTheme;
