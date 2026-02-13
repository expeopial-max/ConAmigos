import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    StatusBar,
    Platform,
    Dimensions,
} from 'react-native';
import { colors } from '../../theme/colors';

const { height } = Dimensions.get('window');

interface EventSuccessScreenProps {
    navigation: any;
}

const EventSuccessScreen: React.FC<EventSuccessScreenProps> = ({ navigation }) => {
    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            {/* Background Image */}
            <Image
                source={{ uri: 'https://picsum.photos/id/453/800/1200' }}
                style={styles.bgImage}
            />

            {/* Dark overlay */}
            <View style={styles.overlay} />

            {/* Content */}
            <View style={styles.content}>
                <View style={styles.textBlock}>
                    <Text style={styles.title}>Захід успішно створено</Text>
                    <Text style={styles.subtitle}>
                        Вітаємо! Ваш захід був успішно{'\n'}створений. Перегляньте зустріч на{'\n'}головній сторінці.
                    </Text>
                </View>

                <View style={styles.bottomWrap}>
                    <TouchableOpacity
                        style={styles.viewBtn}
                        onPress={() =>
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'Main' }],
                            })
                        }
                        activeOpacity={0.85}
                    >
                        <Text style={styles.viewBtnText}>Переглянути</Text>
                    </TouchableOpacity>
                    <View style={styles.homeIndicator} />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#000' },
    bgImage: {
        position: 'absolute',
        width: '100%',
        height: height * 0.55,
        top: 0,
    },
    overlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    content: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    textBlock: {
        alignItems: 'center',
        paddingHorizontal: 30,
        marginBottom: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#fff',
        fontFamily: 'Montserrat_700Bold',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        fontFamily: 'Roboto_400Regular',
        textAlign: 'center',
        lineHeight: 22,
    },
    bottomWrap: {
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === 'ios' ? 20 : 16,
    },
    viewBtn: {
        backgroundColor: colors.primary,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
    },
    viewBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
    homeIndicator: {
        width: 134,
        height: 5,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.5)',
        alignSelf: 'center',
        marginTop: 12,
    },
});

export default EventSuccessScreen;
