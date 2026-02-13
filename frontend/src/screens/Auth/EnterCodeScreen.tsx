import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomButton from '../../components/ui/CustomButton';
import AuthFooterLink from '../../components/ui/AuthFooterLink';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface EnterCodeScreenProps {
    navigation: any;
    route: any;
}

const EnterCodeScreen: React.FC<EnterCodeScreenProps> = ({ navigation, route }) => {
    const insets = useSafeAreaInsets();
    const [code, setCode] = useState(['', '', '', '']);
    const [error, setError] = useState('');
    const [timer, setTimer] = useState(60);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleCodeChange = (value: string, index: number) => {
        if (value.length > 1) {
            value = value[value.length - 1];
        }

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);
        setError('');

        // Auto-focus next input
        if (value && index < 3) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = () => {
        const fullCode = code.join('');
        if (fullCode.length !== 4) {
            setError('Please enter the full code');
            return;
        }
        // TODO: Verify code via API
        const screenName = route.params?.flow === 'email' ? 'ResetPassword' : 'Main';
        navigation.navigate(screenName);
    };

    const handleResend = () => {
        if (timer === 0) {
            setTimer(60);
            // TODO: Resend code via API
        }
    };

    const title = route.params?.flow === 'email' ? 'Please check your email' : 'Enter code';
    const subtitle = route.params?.flow === 'email'
        ? `We've sent a code to ${route.params?.email || 'your email'}`
        : `We've sent an SMS with an activation code to your phone`;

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
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>

                {/* Code Input */}
                <View style={styles.codeRow}>
                    {code.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => { inputRefs.current[index] = ref; }}
                            style={[
                                styles.codeInput,
                                digit ? styles.codeInputFilled : null,
                                error ? styles.codeInputError : null,
                            ]}
                            value={digit}
                            onChangeText={(value) => handleCodeChange(value, index)}
                            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                            keyboardType="number-pad"
                            maxLength={1}
                            textAlign="center"
                        />
                    ))}
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <CustomButton
                    title="Verify"
                    onPress={handleVerify}
                    style={{ marginTop: 24 }}
                />

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>
                        {timer > 0
                            ? `Send code again ${Math.floor(timer / 60)}:${(timer % 60).toString().padStart(2, '0')}`
                            : ''}
                    </Text>
                    {timer === 0 && (
                        <AuthFooterLink
                            text="I didn't receive a code."
                            linkText="Resend"
                            onPress={handleResend}
                        />
                    )}
                </View>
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
        lineHeight: 22,
    },
    codeRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
    },
    codeInput: {
        width: 64,
        height: 64,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: colors.inputBorder,
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        backgroundColor: colors.white,
    },
    codeInputFilled: {
        borderColor: colors.black,
    },
    codeInputError: {
        borderColor: colors.error,
    },
    errorText: {
        ...typography.caption1,
        color: colors.error,
        textAlign: 'center',
        marginTop: 8,
    },
    resendContainer: {
        alignItems: 'center',
        marginTop: 24,
    },
    resendText: {
        ...typography.footnote,
        color: colors.textSecondary,
    },
});

export default EnterCodeScreen;
