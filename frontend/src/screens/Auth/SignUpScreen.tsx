import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import CustomInput from '../../components/ui/CustomInput';
import CustomButton from '../../components/ui/CustomButton';
import SocialButtons from '../../components/ui/SocialButtons';
import AuthFooterLink from '../../components/ui/AuthFooterLink';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { apiRegister, apiGoogleAuth, saveToken } from '../../services/api';

interface SignUpScreenProps {
    navigation: any;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{
        email?: string;
        password?: string;
        confirmPassword?: string;
    }>({});
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    useEffect(() => {
        GoogleSignin.configure({
            androidClientId: process.env.EXPO_PUBLIC_ANDROID_CLIENT_ID,
        });
    }, []);

    const handleGoogleSignIn = async () => {
        setGoogleLoading(true);
        try {
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            const idToken = userInfo.data?.idToken ?? (userInfo as any).idToken;
            if (!idToken) throw new Error('No ID token');

            const data = await apiGoogleAuth(idToken);
            if (data.token) {
                await saveToken(data.token);
            }
            navigation.navigate('ChooseLanguage');
        } catch (error: any) {
            if (error.code === statusCodes.SIGN_IN_CANCELLED) return;
            if (error.code === statusCodes.IN_PROGRESS) return;
            Alert.alert('Google Sign-In Error', error.message || 'Something went wrong');
        } finally {
            setGoogleLoading(false);
        }
    };

    const validate = (): boolean => {
        const newErrors: {
            email?: string;
            password?: string;
            confirmPassword?: string;
        } = {};

        if (!email.trim()) {
            newErrors.email = 'Please enter your email address';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter your email address';
        }

        if (!password) {
            newErrors.password = 'Must be 8 or more characters, and contain at least 1 number or special character';
        } else if (password.length < 8) {
            newErrors.password = 'Must be 8 or more characters, and contain at least 1 number or special character';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Must be 8 or more characters, and contain at least 1 number or special character';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSignUp = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            const data = await apiRegister('User', email.trim().toLowerCase(), password, 18);
            if (data.token) {
                await saveToken(data.token);
            }
            navigation.navigate('ChooseLanguage');
        } catch (error: any) {
            const msg = error.message || '';
            if (msg.includes('існує') || msg.includes('email')) {
                setErrors({ email: 'This email is already registered' });
            } else {
                setErrors({ general: msg || 'Registration error' } as any);
            }
        } finally {
            setLoading(false);
        }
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
                {/* Header */}
                <Text style={styles.title}>Sign up</Text>

                {/* Form */}
                <View style={styles.form}>
                    <CustomInput
                        label="Email"
                        placeholder="example@gmail.com"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        error={errors.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <CustomInput
                        label="Create a password"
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

                {/* Privacy Policy */}
                <Text style={styles.privacyText}>
                    By using this application, you agree to the terms of the{' '}
                    <Text style={styles.privacyLink}>Privacy Policy</Text>
                </Text>

                {/* Sign Up Button */}
                <CustomButton
                    title="Create account"
                    onPress={handleSignUp}
                    loading={loading}
                    style={{ marginTop: 20 }}
                />

                {/* Social Registration */}
                <SocialButtons label="Or Register with" onGooglePress={handleGoogleSignIn} />

                {/* Footer Link */}
                <AuthFooterLink
                    text="Already have an account?"
                    linkText="Log in"
                    onPress={() => navigation.navigate('Login')}
                />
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
        marginBottom: 32,
        marginTop: 20,
    },
    form: {
        marginBottom: 8,
    },
    privacyText: {
        ...typography.caption1,
        color: colors.textSecondary,
        lineHeight: 18,
    },
    privacyLink: {
        color: colors.text,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
});

export default SignUpScreen;
