import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import {
    useFonts,
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import {
    Roboto_300Light,
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
} from '@expo-google-fonts/roboto';

import WelcomeScreen from './src/screens/Auth/WelcomeScreen';
import LoginScreen from './src/screens/Auth/LoginScreen';
import SignUpScreen from './src/screens/Auth/SignUpScreen';
import ForgotPasswordScreen from './src/screens/Auth/ForgotPasswordScreen';
import EnterCodeScreen from './src/screens/Auth/EnterCodeScreen';
import ResetPasswordScreen from './src/screens/Auth/ResetPasswordScreen';
import PasswordChangedScreen from './src/screens/Auth/PasswordChangedScreen';
import PrivacyPolicyScreen from './src/screens/Auth/PrivacyPolicyScreen';
import NoConnectionScreen from './src/screens/Auth/NoConnectionScreen';
import Tabs from './src/navigation/Tabs';
import CreateEventScreen from './src/screens/Main/CreateEventScreen';
import EventSuccessScreen from './src/screens/Main/EventSuccessScreen';
import LocationPickerScreen from './src/screens/Main/LocationPickerScreen';
import EventDetailScreen from './src/screens/Main/EventDetailScreen';
import EventJoinScreen from './src/screens/Main/EventJoinScreen';
import JoinSuccessScreen from './src/screens/Main/JoinSuccessScreen';
import ProfileEditScreen from './src/screens/Main/ProfileEditScreen';
import SettingsScreen from './src/screens/Main/SettingsScreen';
import NotificationsScreen from './src/screens/Main/NotificationsScreen';
import SearchScreen from './src/screens/Main/SearchScreen';
import FilterScreen from './src/screens/Main/FilterScreen';
import EventRatingScreen from './src/screens/Main/EventRatingScreen';
import RatingThankYouScreen from './src/screens/Main/RatingThankYouScreen';
import EventFeedbackScreen from './src/screens/Main/EventFeedbackScreen';
import LanguageSettingsScreen from './src/screens/Main/LanguageSettingsScreen';
import InterestsSettingsScreen from './src/screens/Main/InterestsSettingsScreen';
import SubscriptionScreen from './src/screens/Main/SubscriptionScreen';
import AdminScreen from './src/screens/Main/AdminScreen';
import HelpScreen from './src/screens/Main/HelpScreen';
import ChooseLanguageScreen from './src/screens/Onboarding/ChooseLanguageScreen';
import ChoosePlanScreen from './src/screens/Onboarding/ChoosePlanScreen';
import OnboardingNameScreen from './src/screens/Onboarding/OnboardingNameScreen';
import OnboardingAgeScreen from './src/screens/Onboarding/OnboardingAgeScreen';
import OnboardingInterestsScreen from './src/screens/Onboarding/OnboardingInterestsScreen';
import OnboardingLocationScreen from './src/screens/Onboarding/OnboardingLocationScreen';
import OnboardingSlidesScreen from './src/screens/Onboarding/OnboardingSlidesScreen';
import LogoSplashScreen from './src/screens/Onboarding/LogoSplashScreen';
import { EventsProvider } from './src/context/EventsContext';
import { ProfileProvider } from './src/context/ProfileContext';
import { colors } from './src/theme/colors';
import { initAuth, getToken } from './src/services/api';

const Stack = createNativeStackNavigator();

export default function App() {
    const [fontsLoaded] = useFonts({
        Montserrat_300Light,
        Montserrat_400Regular,
        Montserrat_500Medium,
        Montserrat_600SemiBold,
        Montserrat_700Bold,
        Roboto_300Light,
        Roboto_400Regular,
        Roboto_500Medium,
        Roboto_700Bold,
    });

    const [isAuthLoaded, setIsAuthLoaded] = React.useState(false);

    React.useEffect(() => {
        initAuth().then(() => {
            setIsAuthLoaded(true);
        });
    }, []);

    if (!fontsLoaded || !isAuthLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <ProfileProvider>
            <EventsProvider>
                <NavigationContainer>
                    <StatusBar style="auto" />
                    <Stack.Navigator
                        initialRouteName={getToken() ? "Main" : "OnboardingSlides"}
                        screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: colors.background },
                            animation: 'slide_from_right',
                        }}
                    >
                        {/* Auth Flow */}
                        <Stack.Screen name="OnboardingSlides" component={OnboardingSlidesScreen} />
                        <Stack.Screen name="Welcome" component={WelcomeScreen} />
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                        <Stack.Screen name="EnterCode" component={EnterCodeScreen} />
                        <Stack.Screen name="CheckEmail" component={EnterCodeScreen} initialParams={{ flow: 'email' }} />
                        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
                        <Stack.Screen name="PasswordChanged" component={PasswordChangedScreen} />
                        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
                        <Stack.Screen name="NoConnection" component={NoConnectionScreen} />

                        {/* Onboarding Flow */}
                        <Stack.Screen name="ChooseLanguage" component={ChooseLanguageScreen} />
                        <Stack.Screen name="ChoosePlan" component={ChoosePlanScreen} />
                        <Stack.Screen name="OnboardingName" component={OnboardingNameScreen} />
                        <Stack.Screen name="OnboardingAge" component={OnboardingAgeScreen} />
                        <Stack.Screen name="OnboardingLocation" component={OnboardingLocationScreen} />
                        <Stack.Screen name="OnboardingInterests" component={OnboardingInterestsScreen} />
                        <Stack.Screen name="LogoSplash" component={LogoSplashScreen} />

                        {/* Main App */}
                        <Stack.Screen name="Main" component={Tabs} />
                        <Stack.Screen name="CreateEvent" component={CreateEventScreen} />
                        <Stack.Screen name="EventSuccess" component={EventSuccessScreen} />
                        <Stack.Screen name="LocationPicker" component={LocationPickerScreen} />
                        <Stack.Screen name="EventDetail" component={EventDetailScreen} />
                        <Stack.Screen name="EventJoin" component={EventJoinScreen} />
                        <Stack.Screen name="JoinSuccess" component={JoinSuccessScreen} />
                        <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
                        <Stack.Screen name="Settings" component={SettingsScreen} />
                        <Stack.Screen name="Notifications" component={NotificationsScreen} />
                        <Stack.Screen name="Search" component={SearchScreen} />
                        <Stack.Screen name="Filter" component={FilterScreen} />
                        <Stack.Screen name="EventRating" component={EventRatingScreen} />
                        <Stack.Screen name="RatingThankYou" component={RatingThankYouScreen} />
                        <Stack.Screen name="EventFeedback" component={EventFeedbackScreen} />
                        <Stack.Screen name="LanguageSettings" component={LanguageSettingsScreen} />
                        <Stack.Screen name="InterestsSettings" component={InterestsSettingsScreen} />
                        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
                        <Stack.Screen name="Admin" component={AdminScreen} />
                        <Stack.Screen name="Help" component={HelpScreen} />
                    </Stack.Navigator>
                </NavigationContainer>
            </EventsProvider>
        </ProfileProvider>
    );
}
