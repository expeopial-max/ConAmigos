import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Platform,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProfile } from '../../context/ProfileContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface OnboardingNameScreenProps {
    navigation: any;
    route: any;
}

const OnboardingNameScreen: React.FC<OnboardingNameScreenProps> = ({ navigation, route }) => {
    const language = route.params?.language || 'en';
    const isUk = language === 'uk';
    const { updateProfile } = useProfile();
    const [name, setName] = useState('');

    const handleConfirm = () => {
        if (!name.trim()) {
            Alert.alert(isUk ? 'Помилка' : 'Error', isUk ? 'Введіть ваше ім\'я' : 'Please enter your name');
            return;
        }
        updateProfile({ name: name.trim() });
        navigation.navigate('OnboardingAge', { language });
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <LinearGradient
                colors={['#1A0A00', '#3D1800', '#8B3A00', '#D4621A', '#FF7A2E', '#FF8C42']}
                locations={[0, 0.15, 0.35, 0.55, 0.75, 1]}
                style={StyleSheet.absoluteFill}
            />

            {/* Back */}
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={26} color="#fff" />
            </TouchableOpacity>

            {/* Content */}
            <View style={styles.content}>
                <Text style={styles.title}>
                    {isUk ? 'Дайте відповіді на\nдекілька питань' : 'Answer a few\nquestions'}
                </Text>
                <Text style={styles.question}>
                    {isUk ? 'Як вас звати?' : 'What is your name?'}
                </Text>

                <Text style={styles.inputLabel}>
                    {isUk ? 'Вкажіть ім\'я' : 'Enter your name'}
                </Text>
                <View style={styles.inputWrap}>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder={isUk ? 'Марк' : 'Mark'}
                        placeholderTextColor="rgba(255,255,255,0.4)"
                    />
                </View>
            </View>

            {/* Confirm Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={handleConfirm}
                    activeOpacity={0.85}
                >
                    <Text style={styles.confirmBtnText}>
                        {isUk ? 'Підтвердити' : 'Confirm'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1 },
    backBtn: {
        position: 'absolute',
        top: STATUS_BAR_H + 10,
        left: 16,
        zIndex: 10,
        padding: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 28,
        paddingTop: STATUS_BAR_H + 60,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        fontFamily: 'Montserrat_800ExtraBold',
        marginBottom: 8,
    },
    question: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
        fontFamily: 'Montserrat_700Bold',
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.6)',
        fontFamily: 'Roboto_400Regular',
        marginBottom: 8,
    },
    inputWrap: {
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 14,
        paddingHorizontal: 18,
        paddingVertical: Platform.OS === 'ios' ? 16 : 12,
    },
    input: {
        fontSize: 16,
        color: '#fff',
        fontFamily: 'Roboto_400Regular',
        padding: 0,
    },
    bottomWrap: {
        paddingHorizontal: 28,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    confirmBtn: {
        backgroundColor: '#000',
        borderRadius: 30,
        paddingVertical: 18,
        alignItems: 'center',
    },
    confirmBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default OnboardingNameScreen;
