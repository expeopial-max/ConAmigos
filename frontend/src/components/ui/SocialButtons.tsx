import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface SocialButtonsProps {
    label?: string;
    onGooglePress?: () => void;
    onApplePress?: () => void;
}

const SocialButtons: React.FC<SocialButtonsProps> = ({
    label = 'Or Register with',
    onGooglePress,
    onApplePress,
}) => {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.buttonsRow}>
                <TouchableOpacity
                    style={styles.socialButton}
                    onPress={onGooglePress}
                    activeOpacity={0.7}
                >
                    <Text style={styles.socialIcon}>G</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.socialButton}
                    onPress={onApplePress}
                    activeOpacity={0.7}
                >
                    <Ionicons name="logo-apple" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginTop: 24,
    },
    label: {
        ...typography.footnote,
        color: colors.textSecondary,
        marginBottom: 16,
    },
    buttonsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    socialButton: {
        width: 52,
        height: 52,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
    },
    socialIcon: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.black,
    },
});

export default SocialButtons;
