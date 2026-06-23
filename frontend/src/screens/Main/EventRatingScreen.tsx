import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';
import StarRating from '../../components/ui/StarRating';

export default function EventRatingScreen({ navigation, route }: any) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const eventTitle = route?.params?.eventTitle || 'Festival "Summer 28"';
    const eventDate = route?.params?.eventDate || 'Jun 30, 2026';
    const eventImage = route?.params?.eventImage;

    const handleSubmit = () => {
        // Submit rating
        navigation.navigate('RatingThankYou', {
            eventTitle,
            rating,
            comment,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Rate Event</Text>
                <View style={{ width: 40 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Event Info */}
                    <View style={styles.eventCard}>
                        <View style={styles.eventImagePlaceholder}>
                            {eventImage ? (
                                <Image source={{ uri: eventImage }} style={styles.eventImage} />
                            ) : (
                                <View style={[styles.eventImage, { backgroundColor: colors.lighterGray }]}>
                                    <Ionicons name="image" size={40} color={colors.gray} />
                                </View>
                            )}
                        </View>
                        <View style={styles.eventInfo}>
                            <Text style={styles.eventTitle}>{eventTitle}</Text>
                            <Text style={styles.eventDate}>{eventDate}</Text>
                        </View>
                    </View>

                    {/* Rating Section */}
                    <View style={styles.ratingSection}>
                        <Text style={styles.ratingLabel}>
                            How was the event? Give a rating and leave a review
                        </Text>
                        <View style={styles.starsContainer}>
                            <StarRating
                                rating={rating}
                                onRate={setRating}
                                editable={true}
                                size={40}
                                color={colors.primary}
                            />
                        </View>
                    </View>

                    {/* Comment Section */}
                    <View style={styles.commentSection}>
                        <Text style={styles.commentLabel}>Your comment</Text>
                        <TextInput
                            style={styles.commentInput}
                            placeholder="Write your review..."
                            placeholderTextColor={colors.placeholder}
                            multiline
                            textAlignVertical="top"
                            value={comment}
                            onChangeText={setComment}
                            maxLength={500}
                        />
                        <Text style={styles.charCount}>{comment.length}/500</Text>
                    </View>

                    <View style={{ height: 20 }} />
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Submit Button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        rating === 0 && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={rating === 0}
                    activeOpacity={0.8}
                >
                    <Text style={styles.submitButtonText}>Submit Review</Text>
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
    scrollContent: {
        flex: 1,
        paddingHorizontal: 20,
    },
    eventCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        padding: 12,
        backgroundColor: colors.veryLightGray,
        borderRadius: 12,
    },
    eventImagePlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 8,
        overflow: 'hidden',
    },
    eventImage: {
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    eventInfo: {
        flex: 1,
        marginLeft: 12,
    },
    eventTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.black,
    },
    eventDate: {
        ...typography.footnote,
        color: colors.textSecondary,
        marginTop: 4,
    },
    ratingSection: {
        alignItems: 'center',
        marginTop: 32,
    },
    ratingLabel: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    starsContainer: {
        marginBottom: 8,
    },
    commentSection: {
        marginTop: 28,
    },
    commentLabel: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.black,
        marginBottom: 10,
    },
    commentInput: {
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 12,
        padding: 14,
        minHeight: 120,
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 15,
        color: colors.black,
    },
    charCount: {
        ...typography.caption2,
        color: colors.lightGray,
        textAlign: 'right',
        marginTop: 6,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingBottom: 30,
        paddingTop: 10,
    },
    submitButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    submitButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
});
