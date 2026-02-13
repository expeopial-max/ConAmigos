import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomInput from '../../components/ui/CustomInput';
import CustomButton from '../../components/ui/CustomButton';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface ResetPasswordScreenProps {
    navigation: any;
}

const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{
        password?: string;
        confirmPassword?: string;
    }>({});

    const handleReset = () => {
        const newErrors: { password?: string; confirmPassword?: string } = {};

        if (!password || password.length < 8) {
            newErrors.password = 'Must be 8 or more characters';
        }
        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        // TODO: Reset password via API
        navigation.navigate('PasswordChanged');
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar barStyle="dark-content" />
            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + 20 },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.title}>Reset password</Text>
                <Text style={styles.subtitle}>
                    Create a new password for your account.
                </Text>

                <View style={styles.form}>
                    <CustomInput
                        label="New password"
                        placeholder="must be 8 characters"
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            if (errors.password) setErrors({ ...errors, password: undefined });
                        }}
                        error={errors.password}
                        isPassword
                    />

                    <CustomInput
                        label="Confirm password"
                        placeholder="repeat password"
                        value={confirmPassword}
                        onChangeText={(text) => {
                            setConfirmPassword(text);
                            if (errors.confirmPassword)
                                setErrors({ ...errors, confirmPassword: undefined });
                        }}
                        error={errors.confirmPassword}
                        isPassword
                    />
                </View>

                <CustomButton title="Reset password" onPress={handleReset} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    title: {
        ...typography.title1,
        color: colors.text,
        marginBottom: 12,
        marginTop: 20,
    },
    subtitle: {
        ...typography.subhead,
        color: colors.textSecondary,
        marginBottom: 32,
    },
    form: {
        marginBottom: 24,
    },
});

export default ResetPasswordScreen;
