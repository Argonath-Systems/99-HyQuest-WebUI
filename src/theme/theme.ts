import { createTheme, type MantineColorsTuple } from '@mantine/core';

// Hytale-inspired gold color
const gold: MantineColorsTuple = [
  '#fff9e6',
  '#fff2cc',
  '#ffe599',
  '#ffd966',
  '#ffcc33',
  '#d4af37', // Primary gold
  '#b8941f',
  '#9d7a0f',
  '#826104',
  '#674900',
];

const nodeColors = {
  questRoot: '#51cf66', // Green
  stage: '#339af0',     // Blue
  objective: '#22b8cf', // Cyan
  reward: '#d4af37',    // Gold
  condition: '#ff922b', // Orange
  trigger: '#9775fa',   // Purple
  dialog: '#f06595',    // Pink
};

export const theme = createTheme({
  primaryColor: 'gold',
  colors: {
    gold,
  },
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  defaultRadius: 'md',
  black: '#1a1a1a',
  white: '#ffffff',
  other: {
    nodeColors,
  },
});
