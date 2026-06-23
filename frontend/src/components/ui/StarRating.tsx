import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StarRatingProps {
    rating: number;
    maxStars?: number;
    size?: number;
    color?: string;
    emptyColor?: string;
    onRate?: (rating: number) => void;
    editable?: boolean;
}

export default function StarRating({
    rating,
    maxStars = 5,
    size = 28,
    color = '#FF4E24',
    emptyColor = '#D4D4D4',
    onRate,
    editable = false,
}: StarRatingProps) {
    const stars = [];

    for (let i = 1; i <= maxStars; i++) {
        const isFilled = i <= rating;
        stars.push(
            editable ? (
                <TouchableOpacity
                    key={i}
                    onPress={() => onRate?.(i)}
                    style={styles.starButton}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={isFilled ? 'star' : 'star-outline'}
                        size={size}
                        color={isFilled ? color : emptyColor}
                    />
                </TouchableOpacity>
            ) : (
                <View key={i} style={styles.starButton}>
                    <Ionicons
                        name={isFilled ? 'star' : 'star-outline'}
                        size={size}
                        color={isFilled ? color : emptyColor}
                    />
                </View>
            )
        );
    }

    return <View style={styles.container}>{stars}</View>;
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    starButton: {
        marginHorizontal: 2,
    },
});
