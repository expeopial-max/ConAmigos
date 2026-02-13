import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface CustomInputProps extends TextInputProps {
    label: string;
    error?: string;
    isPassword?: boolean;
}

const CustomInput: React.FC<CustomInputProps> = ({
    label,
    error,
    isPassword = false,
    style,
    ...rest
}) => {
    const [isSecure, setIsSecure] = useState(isPassword);

    return (
        <View style={styles.container}>
            <Text style={[styles.label, error ? styles.labelError : null]}>
                {error || label}
            </Text>
            <View
                style={[
                    styles.inputContainer,
                    error ? styles.inputContainerError : null,
                ]}
            >
                <TextInput
                    style={[styles.input, style]}
                    placeholderTextColor={colors.placeholder}
                    secureTextEntry={isSecure}
                    autoCapitalize="none"
                    {...rest}
                />
                {isPassword && (
                    <TouchableOpacity
                        onPress={() => setIsSecure(!isSecure)}
                        style={styles.eyeButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={isSecure ? 'eye-off-outline' : 'eye-outline'}
                            size={22}
                            color={colors.mediumGray}
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        ...typography.footnote,
        color: colors.textSecondary,
        marginBottom: 6,
    },
    labelError: {
        color: colors.error,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 12,
        backgroundColor: colors.white,
    },
    inputContainerError: {
        borderColor: colors.inputBorderError,
        backgroundColor: '#FFF5F5',
    },
    input: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        ...typography.body,
        color: colors.text,
        fontSize: 15,
    },
    eyeButton: {
        paddingHorizontal: 14,
    },
});

export default CustomInput;
