import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    FlatList,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const MOCK_LOCATIONS = [
    { id: '1', name: 'Embankment, Dnipro', detail: 'Dnipro, Dnipropetrovsk region, Ukraine', icon: 'location' },
    { id: '2', name: 'Location 2', detail: 'Lorem ipsum dolor sit amet, consectetur', icon: 'location' },
    { id: '3', name: 'Location 3', detail: 'Lorem ipsum dolor sit amet, consectetur', icon: 'location' },
    { id: '4', name: 'Location 4', detail: 'Lorem ipsum dolor sit amet, consectetur', icon: 'location' },
    { id: '5', name: 'Location 5', detail: 'Lorem ipsum dolor sit amet, consectetur', icon: 'location' },
];

export default function OnboardingLocationScreen({ navigation }: any) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

    const filteredLocations = MOCK_LOCATIONS.filter(loc =>
        loc.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleConfirm = () => {
        navigation.navigate('OnboardingInterests', {
            location: selectedLocation,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            {/* Orange Header */}
            <LinearGradient
                colors={[colors.primary, '#FF7A55']}
                style={styles.headerGradient}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Location</Text>
                <View style={{ width: 40 }} />
            </LinearGradient>

            {/* Search */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={colors.lightGray} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Your city or area"
                        placeholderTextColor={colors.placeholder}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color={colors.lightGray} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Location List */}
            <FlatList
                data={filteredLocations}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.locationItem,
                            selectedLocation === item.id && styles.locationItemActive,
                        ]}
                        onPress={() => setSelectedLocation(item.id)}
                        activeOpacity={0.7}
                    >
                        <View style={[
                            styles.locationIcon,
                            selectedLocation === item.id && styles.locationIconActive,
                        ]}>
                            <Ionicons
                                name="location"
                                size={18}
                                color={selectedLocation === item.id ? colors.white : colors.primary}
                            />
                        </View>
                        <View style={styles.locationInfo}>
                            <Text style={[
                                styles.locationName,
                                selectedLocation === item.id && styles.locationNameActive,
                            ]}>
                                {item.name}
                            </Text>
                            <Text style={styles.locationDetail} numberOfLines={1}>
                                {item.detail}
                            </Text>
                        </View>
                    </TouchableOpacity>
                )}
            />

            {/* Confirm Button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={[
                        styles.confirmButton,
                        !selectedLocation && styles.confirmButtonDisabled,
                    ]}
                    onPress={handleConfirm}
                    disabled={!selectedLocation}
                    activeOpacity={0.8}
                >
                    <Text style={styles.confirmButtonText}>Confirm</Text>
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
    headerGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        paddingTop: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.title3,
        color: colors.white,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.veryLightGray,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 16,
        color: colors.black,
    },
    listContent: {
        paddingHorizontal: 16,
    },
    locationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.veryLightGray,
    },
    locationItemActive: {
        backgroundColor: 'rgba(255,78,36,0.05)',
        borderRadius: 12,
        paddingHorizontal: 10,
        marginHorizontal: -10,
    },
    locationIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,78,36,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationIconActive: {
        backgroundColor: colors.primary,
    },
    locationInfo: {
        flex: 1,
        marginLeft: 12,
    },
    locationName: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 15,
        color: colors.black,
    },
    locationNameActive: {
        color: colors.primary,
    },
    locationDetail: {
        ...typography.caption1,
        color: colors.textSecondary,
        marginTop: 2,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingBottom: 30,
        paddingTop: 10,
    },
    confirmButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    confirmButtonDisabled: {
        opacity: 0.5,
    },
    confirmButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
});
