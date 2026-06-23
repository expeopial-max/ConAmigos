import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';
import StarRating from '../../components/ui/StarRating';

export default function RatingThankYouScreen({ navigation, route }: any) {
    const rating = route?.params?.rating || 5;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                {/* Rating display */}
                <View style={styles.ratingCard}>
                    <Text style={styles.ratingLabel}>Your rating</Text>
                    <StarRating rating={rating} size={32} color={colors.primary} />
                </View>

                {/* Thank you message */}
                <View style={styles.thankYouContainer}>
                    <LinearGradient
                        colors={[colors.primary, '#FF7A55']}
                        style={styles.thankYouGradient}
                    >
                        <Ionicons name="heart" size={40} color={colors.white} />
                        <Text style={styles.thankYouTitle}>Thank you for your review!</Text>
                        <Text style={styles.thankYouSubtitle}>
                            Your review helps others{'\n'}find the best events
                        </Text>
                    </LinearGradient>
                </View>

                {/* Action button */}
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Main')}
                    activeOpacity={0.8}
                >
                    <Text style={styles.actionButtonText}>Go Home</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    ratingCard: {
        alignItems: 'center',
        marginBottom: 32,
    },
    ratingLabel: {
        ...typography.subhead,
        color: colors.textSecondary,
        marginBottom: 12,
    },
    thankYouContainer: {
        width: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 40,
    },
    thankYouGradient: {
        paddingVertical: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    thankYouTitle: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 24,
        color: colors.white,
        marginTop: 16,
        textAlign: 'center',
    },
    thankYouSubtitle: {
        ...typography.body,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        marginTop: 8,
    },
    actionButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 48,
        alignItems: 'center',
    },
    actionButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
});
