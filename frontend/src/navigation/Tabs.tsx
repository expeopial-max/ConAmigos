import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import HomeScreen from '../screens/Main/HomeScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';

const Tab = createBottomTabNavigator();

const Placeholder = () => (
    <View style={{ flex: 1, backgroundColor: colors.background }} />
);

// Empty component — we intercept the tab press
const CreatePlaceholder = () => (
    <View style={{ flex: 1, backgroundColor: colors.background }} />
);

export default function Tabs() {
    const navigation = useNavigation<any>();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.white,
                    borderTopColor: colors.lighterGray,
                    height: 60,
                    paddingBottom: 10,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap = 'home';

                    if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                    else if (route.name === 'Map') iconName = focused ? 'map' : 'map-outline';
                    else if (route.name === 'Create') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                        size = 32;
                    }
                    else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
            <Tab.Screen name="Map" component={Placeholder} options={{ title: 'Map' }} />
            <Tab.Screen
                name="Create"
                component={CreatePlaceholder}
                options={{ title: 'Create' }}
                listeners={{
                    tabPress: (e) => {
                        e.preventDefault();
                        navigation.navigate('CreateEvent');
                    },
                }}
            />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
        </Tab.Navigator>
    );
}
