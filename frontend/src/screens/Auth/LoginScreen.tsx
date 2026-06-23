import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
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
import { apiLogin, apiGoogleAuth, saveToken } from '../../services/api';

interface LoginScreenProps {
    navigation: any;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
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
            navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        } catch (error: any) {
            if (error.code === statusCodes.SIGN_IN_CANCELLED) return;
            if (error.code === statusCodes.IN_PROGRESS) return;
            Alert.alert('Google Sign-In Error', error.message || 'Something went wrong');
        } finally {
            setGoogleLoading(false);
        }
    };

    const validate = (): boolean => {
        const newErrors: { email?: string; password?: string } = {};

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

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;

        setLoading(true);
        setErrors({});
        try {
            const data = await apiLogin(email.trim().toLowerCase(), password);
            if (data.token) {
                await saveToken(data.token);
            }
            navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        } catch (error: any) {
            const msg = error.message || '';
            if (msg.includes('пароль') || msg.includes('password')) {
                setErrors({ password: 'Incorrect password' });
            } else if (msg.includes('дані') || msg.includes('email') || msg.includes('знайдено')) {
                setErrors({ email: 'User not found' });
            } else {
                setErrors({ email: msg || 'Login error. Check your connection.' });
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
                <Text style={styles.title}>Log in</Text>

                {/* Form */}
                <View style={styles.form}>
                    <CustomInput
                        label="Email address"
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
                        label="Password"
                        placeholder="must be 8 characters"
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            if (errors.password) setErrors({ ...errors, password: undefined });
                        }}
                        error={errors.password}
                        isPassword
                    />

                    {/* Remember me & Forgot password */}
                    <View style={styles.optionsRow}>
                        <TouchableOpacity
                            style={styles.rememberRow}
                            onPress={() => setRememberMe(!rememberMe)}
                            activeOpacity={0.7}
                        >
                            <View
                                style={[
                                    styles.checkbox,
                                    rememberMe && styles.checkboxChecked,
                                ]}
                            >
                                {rememberMe && (
                                    <Text style={styles.checkmark}>✓</Text>
                                )}
                            </View>
                            <Text style={styles.rememberText}>Remember me</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => navigation.navigate('ForgotPassword')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.forgotText}>Forgot password?</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Login Button */}
                <CustomButton
                    title="Log in"
                    onPress={handleLogin}
                    loading={loading}
                />

                {/* Social Login */}
                <SocialButtons label="Or Login with" onGooglePress={handleGoogleSignIn} />

                {/* Footer Link */}
                <AuthFooterLink
                    text="Don't have an account?"
                    linkText="Sign up"
                    onPress={() => navigation.navigate('SignUp')}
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
        marginBottom: 24,
    },
    optionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    rememberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxChecked: {
        backgroundColor: colors.primary,
    },
    checkmark: {
        color: colors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    rememberText: {
        ...typography.footnote,
        color: colors.text,
    },
    forgotText: {
        ...typography.footnote,
        color: colors.text,
        fontWeight: '500',
    },
});

export default LoginScreen;
