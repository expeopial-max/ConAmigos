import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ViewStyle,
    TextStyle,
    ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type ButtonVariant = 'primary' | 'outline' | 'outlineOrange';

interface CustomButtonProps {
    title: string;
    onPress: () => void;
    variant?: ButtonVariant;
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

const CustomButton: React.FC<CustomButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
    textStyle,
}) => {
    const buttonStyles = [
        styles.button,
        variant === 'primary' && styles.primaryButton,
        variant === 'outline' && styles.outlineButton,
        variant === 'outlineOrange' && styles.outlineOrangeButton,
        disabled && styles.disabledButton,
        style,
    ];

    const textStyles = [
        styles.buttonText,
        variant === 'primary' && styles.primaryText,
        variant === 'outline' && styles.outlineText,
        variant === 'outlineOrange' && styles.outlineOrangeText,
        textStyle,
    ];

    return (
        <TouchableOpacity
            style={buttonStyles}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator
                    color={variant === 'primary' ? colors.white : colors.black}
                />
            ) : (
                <Text style={textStyles}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    primaryButton: {
        backgroundColor: colors.black,
    },
    outlineButton: {
        borderWidth: 1.5,
        borderColor: colors.black,
        backgroundColor: 'transparent',
    },
    outlineOrangeButton: {
        borderWidth: 2,
        borderColor: colors.white,
        backgroundColor: 'transparent',
    },
    disabledButton: {
        opacity: 0.5,
    },
    buttonText: {
        ...typography.headline,
        fontSize: 16,
    },
    primaryText: {
        color: colors.white,
    },
    outlineText: {
        color: colors.black,
    },
    outlineOrangeText: {
        color: colors.white,
    },
});

export default CustomButton;
