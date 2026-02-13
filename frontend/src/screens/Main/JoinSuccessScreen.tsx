import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    StatusBar,
    Platform,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { colors } from '../../theme/colors';

const { width, height } = Dimensions.get('window');

interface JoinSuccessScreenProps {
    navigation: any;
    route: any;
}

const JoinSuccessScreen: React.FC<JoinSuccessScreenProps> = ({ navigation, route }) => {
    const { event } = route.params;

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Background Image */}
            <Image
                source={{ uri: event.image || 'https://picsum.photos/id/453/800/1200' }}
                style={styles.bgImage}
            />

            {/* Dark overlay */}
            <View style={styles.overlay} />

            {/* Content */}
            <View style={styles.content}>
                <View style={styles.textWrap}>
                    <Text style={styles.title}>
                        Ви долучились до заходу{'\n'}"{event.title}"
                    </Text>
                    <Text style={styles.subtitle}>
                        Вітаємо! Ви долучились до заходу, перейдіть на головну сторінку, аби переглянути.
                    </Text>
                </View>

                <View style={styles.bottomWrap}>
                    <TouchableOpacity
                        style={styles.viewBtn}
                        onPress={() => navigation.navigate('Main')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.viewBtnText}>Переглянути</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#000' },
    bgImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        resizeMode: 'cover',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    content: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingBottom: Platform.OS === 'ios' ? 50 : 30,
    },
    textWrap: {
        paddingHorizontal: 30,
        marginBottom: 30,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#fff',
        fontFamily: 'Montserrat_700Bold',
        textAlign: 'center',
        lineHeight: 34,
        marginBottom: 14,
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
});

export default JoinSuccessScreen;
