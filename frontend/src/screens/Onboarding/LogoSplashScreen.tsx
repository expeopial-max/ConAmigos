import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
    Image,
} from 'react-native';
import { colors } from '../../theme/colors';

interface LogoSplashScreenProps {
    navigation: any;
}

const LogoSplashScreen: React.FC<LogoSplashScreenProps> = ({ navigation }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            navigation.replace('Main');
        }, 2000);
        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <View style={styles.center}>
                <Image
                    source={require('../../../assets/images/icon.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.brand}>ConAmigos</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.primary,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: 140,
        height: 140,
        marginBottom: 20,
        tintColor: '#fff',
    },
    brand: {
        fontSize: 32,
        fontWeight: '800',
        color: '#fff',
        fontFamily: 'Montserrat_800ExtraBold',
        letterSpacing: 1,
    },
});

export default LogoSplashScreen;
