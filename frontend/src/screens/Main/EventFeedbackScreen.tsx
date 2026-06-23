import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
    FlatList,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';
import StarRating from '../../components/ui/StarRating';

const MOCK_REVIEWS = [
    {
        id: '1',
        userName: 'Olena K.',
        rating: 5,
        comment: 'Incredible event! It was very fun and interesting. Top-notch organization!',
        date: '2 days ago',
        avatar: null,
    },
    {
        id: '2',
        userName: 'Maksym P.',
        rating: 4,
        comment: 'Great atmosphere, just a bit crowded.',
        date: '3 days ago',
        avatar: null,
    },
    {
        id: '3',
        userName: 'Iryna S.',
        rating: 5,
        comment: 'Excellently organized event! Will definitely come again.',
        date: '5 days ago',
        avatar: null,
    },
    {
        id: '4',
        userName: 'Andrii V.',
        rating: 3,
        comment: 'Not bad, but expected more from the music program.',
        date: '1 week ago',
        avatar: null,
    },
];

export default function EventFeedbackScreen({ navigation, route }: any) {
    const eventTitle = route?.params?.eventTitle || 'Festival "Summer 28"';
    const eventDate = route?.params?.eventDate || 'Jun 30, 2026';
    const averageRating = route?.params?.averageRating || 4.3;
    const totalReviews = MOCK_REVIEWS.length;

    const renderReview = ({ item }: { item: typeof MOCK_REVIEWS[0] }) => (
        <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={18} color={colors.white} />
                </View>
                <View style={styles.reviewerInfo}>
                    <Text style={styles.reviewerName}>{item.userName}</Text>
                    <Text style={styles.reviewDate}>{item.date}</Text>
                </View>
                <StarRating rating={item.rating} size={14} color={colors.primary} />
            </View>
            <Text style={styles.reviewComment}>{item.comment}</Text>
        </View>
    );

    const ListHeader = () => (
        <View>
            {/* Event info */}
            <View style={styles.eventSection}>
                <View style={styles.eventImagePlaceholder}>
                    <Ionicons name="image" size={40} color={colors.lightGray} />
                </View>
                <Text style={styles.eventTitle}>{eventTitle}</Text>
                <Text style={styles.eventDate}>{eventDate}</Text>
            </View>

            {/* Average Rating */}
            <View style={styles.averageSection}>
                <Text style={styles.averageNumber}>{averageRating.toFixed(1)}</Text>
                <StarRating rating={Math.round(averageRating)} size={24} color={colors.primary} />
                <Text style={styles.totalReviews}>{totalReviews} reviews</Text>
            </View>

            {/* Separator */}
            <Text style={styles.reviewsSectionTitle}>Recent Reviews</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Feedback</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={MOCK_REVIEWS}
                renderItem={renderReview}
                keyExtractor={item => item.id}
                ListHeaderComponent={ListHeader}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lighterGray,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.title3,
        color: colors.black,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    eventSection: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    eventImagePlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: colors.veryLightGray,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    eventTitle: {
        ...typography.title3,
        color: colors.black,
        textAlign: 'center',
    },
    eventDate: {
        ...typography.subhead,
        color: colors.textSecondary,
        marginTop: 4,
    },
    averageSection: {
        alignItems: 'center',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: colors.veryLightGray,
        marginBottom: 20,
    },
    averageNumber: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 40,
        color: colors.black,
        marginBottom: 8,
    },
    totalReviews: {
        ...typography.footnote,
        color: colors.textSecondary,
        marginTop: 8,
    },
    reviewsSectionTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 18,
        color: colors.black,
        marginBottom: 14,
    },
    reviewCard: {
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.veryLightGray,
    },
    reviewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    avatarPlaceholder: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    reviewerInfo: {
        flex: 1,
        marginLeft: 10,
    },
    reviewerName: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 14,
        color: colors.black,
    },
    reviewDate: {
        ...typography.caption2,
        color: colors.lightGray,
    },
    reviewComment: {
        ...typography.body,
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 20,
    },
});
