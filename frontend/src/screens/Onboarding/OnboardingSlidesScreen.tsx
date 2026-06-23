import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
    StatusBar,
    ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const { width, height } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        title: 'Find new friends and have a great time',
        subtitle: 'Find new friends and have fun together',
        buttonText: 'Next',
    },
    {
        id: '2',
        title: 'Plan events, be part of amazing adventures',
        subtitle: 'Plan events, be part of cool adventures',
        buttonText: 'Next',
    },
];

export default function OnboardingSlidesScreen({ navigation }: any) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
            setCurrentIndex(currentIndex + 1);
        } else {
            navigation.navigate('Welcome');
        }
    };

    const handleSkip = () => {
        navigation.navigate('Welcome');
    };

    const renderSlide = ({ item }: { item: typeof SLIDES[0] }) => (
        <View style={styles.slide}>
            <LinearGradient
                colors={['#1a0a00', '#2d1200', colors.primary]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.gradient}
            >
                {/* Placeholder for background image */}
                <View style={styles.imageArea}>
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>
                            {item.id === '1' ? '🎉' : '📅'}
                        </Text>
                    </View>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.subtitle}>{item.subtitle}</Text>
                </View>

                {/* Buttons */}
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity
                        style={styles.nextButton}
                        onPress={handleNext}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.nextButtonText}>
                            {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
                        </Text>
                    </TouchableOpacity>

                    {currentIndex < SLIDES.length - 1 && (
                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={handleSkip}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.skipButtonText}>Skip</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Dots */}
                <View style={styles.dotsContainer}>
                    {SLIDES.map((_, idx) => (
                        <View
                            key={idx}
                            style={[
                                styles.dot,
                                currentIndex === idx && styles.dotActive,
                            ]}
                        />
                    ))}
                </View>
            </LinearGradient>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={item => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEnabled={false}
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / width);
                    setCurrentIndex(index);
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    slide: {
        width,
        height,
    },
    gradient: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingBottom: 60,
    },
    imageArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePlaceholder: {
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderEmoji: {
        fontSize: 80,
    },
    content: {
        paddingHorizontal: 30,
        marginBottom: 30,
    },
    title: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 26,
        color: colors.white,
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        ...typography.body,
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'center',
    },
    buttonsContainer: {
        paddingHorizontal: 30,
        marginBottom: 20,
        gap: 12,
    },
    nextButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    nextButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
    skipButton: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    skipButtonText: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 15,
        color: 'rgba(255,255,255,0.5)',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    dotActive: {
        backgroundColor: colors.white,
        width: 24,
    },
});
