// Configuration Expo. EXPO_BASE_URL sert au déploiement GitHub Pages (ex. « /vibngo-front »).
module.exports = {
  expo: {
    name: 'VibnGO',
    slug: 'vibngo',
    version: '0.2.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    scheme: 'vibngo',
    splash: { image: './assets/splash-icon.png', resizeMode: 'contain', backgroundColor: '#fbf9f7' },
    ios: { supportsTablet: false, bundleIdentifier: 'fr.vibngo.app' },
    android: { package: 'fr.vibngo.app', adaptiveIcon: { backgroundColor: '#fbf9f7', foregroundImage: './assets/android-icon-foreground.png', backgroundImage: './assets/android-icon-background.png', monochromeImage: './assets/android-icon-monochrome.png' }, predictiveBackGestureEnabled: false },
    web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png', name: 'VibnGO', shortName: 'VibnGO', backgroundColor: '#fbf9f7', themeColor: '#5a2e1f' },
    plugins: ['expo-font', ['expo-image-picker', { photosPermission: 'VibnGO accède à tes photos pour illustrer tes souvenirs de voyage.' }]],
    experiments: process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {},
  },
};
