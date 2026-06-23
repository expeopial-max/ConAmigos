import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../theme/colors';
import { apiMockActivateSubscription, apiUpdateProfile, getToken } from '../../services/api';
import { useProfile } from '../../context/ProfileContext';

interface LogoSplashScreenProps {
    navigation: any;
}

const LogoSplashScreen: React.FC<LogoSplashScreenProps> = ({ navigation }) => {
    const { profile } = useProfile();

    useEffect(() => {
        const run = async () => {
            if (getToken()) {
                // 1. Синхронізуємо дані профілю з onboarding до API
                try {
                    const updates: Record<string, any> = {};
                    if (profile.name && profile.name !== 'User') updates.name = profile.name;
                    if (profile.age) updates.age = Number(profile.age);
                    if (profile.interests?.length) updates.interests = profile.interests;
                    if (Object.keys(updates).length > 0) {
                        await apiUpdateProfile(updates);
                    }
                } catch (_) {/* не критично */}

                // 2. Активуємо підписку якщо була вибрана платна
                try {
                    const pendingPlanId = await AsyncStorage.getItem('pending_plan_id');
                    if (pendingPlanId && pendingPlanId !== 'free') {
                        await apiMockActivateSubscription(pendingPlanId);
                    }
                } catch (_) {/* не критично */} finally {
                    await AsyncStorage.removeItem('pending_plan_id');
                }
            }

            setTimeout(() => {
                navigation.replace('Main');
            }, 1800);
        };

        run();
    }, [navigation]);

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <View style={styles.center}>
                <Image
                    source={require('../../../assets/images/icon.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.brand}>ConAmigos</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.primary },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    logo: { width: 140, height: 140, marginBottom: 20, tintColor: '#fff' },
    brand: { fontSize: 32, fontWeight: '800', color: '#fff', fontFamily: 'Montserrat_800ExtraBold', letterSpacing: 1 },
});

export default LogoSplashScreen;
