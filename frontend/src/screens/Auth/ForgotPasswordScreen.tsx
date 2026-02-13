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
import AuthFooterLink from '../../components/ui/AuthFooterLink';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface ForgotPasswordScreenProps {
    navigation: any;
}

const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSendCode = () => {
        if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
            setError('Please enter a valid email address');
            return;
        }
        setError('');
        navigation.navigate('CheckEmail', { email });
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
                <Text style={styles.title}>Forgot password?</Text>
                <Text style={styles.subtitle}>
                    Enter your email address and we'll send a code to reset your password.
                </Text>

                <View style={styles.form}>
                    <CustomInput
                        label="Email address"
                        placeholder="example@gmail.com"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (error) setError('');
                        }}
                        error={error || undefined}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </View>

                <CustomButton title="Send code" onPress={handleSendCode} />

                <AuthFooterLink
                    text="Remember it?"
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
        marginBottom: 12,
        marginTop: 20,
    },
    subtitle: {
        ...typography.subhead,
        color: colors.textSecondary,
        marginBottom: 32,
        lineHeight: 22,
    },
    form: {
        marginBottom: 24,
    },
});

export default ForgotPasswordScreen;
