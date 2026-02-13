import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../../components/ui/CustomButton';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface PasswordChangedScreenProps {
    navigation: any;
}

const PasswordChangedScreen: React.FC<PasswordChangedScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
                </View>

                <Text style={styles.title}>Password changed</Text>
                <Text style={styles.subtitle}>
                    Your password has been changed{'\n'}successfully!
                </Text>
            </View>

            <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
                <CustomButton
                    title="Back to login"
                    onPress={() =>
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Welcome' }],
                        })
                    }
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    iconContainer: {
        marginBottom: 24,
    },
    title: {
        ...typography.title1,
        color: colors.text,
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        ...typography.subhead,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    footer: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
});

export default PasswordChangedScreen;
