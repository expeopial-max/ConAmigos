import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface AuthFooterLinkProps {
    text: string;
    linkText: string;
    onPress: () => void;
}

const AuthFooterLink: React.FC<AuthFooterLinkProps> = ({
    text,
    linkText,
    onPress,
}) => {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>
                {text}{' '}
                <Text style={styles.link} onPress={onPress}>
                    {linkText}
                </Text>
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginTop: 24,
    },
    text: {
        ...typography.footnote,
        color: colors.textSecondary,
    },
    link: {
        color: colors.link,
        fontWeight: '600',
    },
});

export default AuthFooterLink;
