import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

export default function NoConnectionScreen({ navigation }: any) {
    const handleRetry = () => {
        // Try to reconnect
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Ionicons name="cloud-offline-outline" size={80} color={colors.lighterGray} />
                </View>

                <Text style={styles.title}>No Internet Connection</Text>
                <Text style={styles.subtitle}>
                    Please check your internet connection and try again
                </Text>

                <TouchableOpacity
                    style={styles.retryButton}
                    onPress={handleRetry}
                    activeOpacity={0.8}
                >
                    <Text style={styles.retryButtonText}>Retry</Text>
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
        paddingHorizontal: 40,
    },
    iconContainer: {
        marginBottom: 28,
    },
    title: {
        ...typography.title3,
        color: colors.black,
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 22,
    },
    retryButton: {
        backgroundColor: colors.black,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 80,
        alignItems: 'center',
    },
    retryButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
});
