import React from 'react';
import { View, Text, StyleSheet, Image, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomButton from '../../components/ui/CustomButton';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface WelcomeScreenProps {
    navigation: any;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();

    return (
        <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />

            {/* Logo and Text */}
            <View style={styles.content}>
                <Image
                    source={require('../../../assets/images/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.title}>Welcome to{'\n'}ConAmigos!</Text>
                <Text style={styles.subtitle}>
                    Your unforgettable moments are{'\n'}waiting for you
                </Text>
            </View>

            {/* Buttons */}
            <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
                <CustomButton
                    title="Sign In"
                    variant="primary"
                    onPress={() => navigation.navigate('Login')}
                />
                <CustomButton
                    title="Create account"
                    variant="outlineOrange"
                    onPress={() => navigation.navigate('SignUp')}
                />
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 24,
    },
    title: {
        ...typography.largeTitle,
        color: colors.white,
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        ...typography.subhead,
        color: 'rgba(255,255,255,0.85)',
        textAlign: 'center',
        lineHeight: 22,
    },
    footer: {
        paddingHorizontal: 24,
        gap: 12,
        paddingBottom: 40,
    },
});

export default WelcomeScreen;
