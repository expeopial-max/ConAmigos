// ConAmigos Design System — Colors
// Based on Figma design system

export const colors = {
  // Brand
  primary: '#FF4E24',
  primaryLight: '#FF4E36',
  black: '#000000',
  nearBlack: '#060603',
  lightBlue: '#5DCCFC',
  error: '#FF0000',

  // Grays
  gray: '#696969',
  mediumGray: '#7F7F7F',
  lightGray: '#A8A8A6',
  lighterGray: '#D4D4D4',
  veryLightGray: '#F9F8F6',
  white: '#FFFFFF',

  // Semantic
  background: '#FFFFFF',
  backgroundGray: '#F9F8F6',
  text: '#000000',
  textSecondary: '#696969',
  placeholder: '#696969',
  inputBorder: '#D4D4D4',
  inputBorderError: '#FF0000',
  link: '#FF4E24',
} as const;

export type ColorKey = keyof typeof colors;
