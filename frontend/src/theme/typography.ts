// ConAmigos Design System — Typography
// Fonts: Montserrat (headings, buttons), Roboto (body, labels)

import { TextStyle } from 'react-native';

export const fontFamilies = {
    montserrat: {
        light: 'Montserrat_300Light',
        regular: 'Montserrat_400Regular',
        medium: 'Montserrat_500Medium',
        semiBold: 'Montserrat_600SemiBold',
        bold: 'Montserrat_700Bold',
    },
    roboto: {
        light: 'Roboto_300Light',
        regular: 'Roboto_400Regular',
        medium: 'Roboto_500Medium',
        bold: 'Roboto_700Bold',
    },
} as const;

export const typography: Record<string, TextStyle> = {
    largeTitle: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 34,
        lineHeight: 41,
    },
    title1: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 28,
        lineHeight: 34,
    },
    title2: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 22,
        lineHeight: 28,
    },
    title3: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 20,
        lineHeight: 25,
    },
    headline: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 17,
        lineHeight: 22,
    },
    body: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 17,
        lineHeight: 22,
    },
    callout: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 16,
        lineHeight: 21,
    },
    subhead: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 15,
        lineHeight: 20,
    },
    footnote: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 13,
        lineHeight: 18,
    },
    caption1: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 12,
        lineHeight: 16,
    },
    caption2: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 11,
        lineHeight: 13,
    },
} as const;
