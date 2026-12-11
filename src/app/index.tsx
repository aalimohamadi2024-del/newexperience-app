
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';

const WEBSITE_URL = 'https://newexperience.ir/';
const LOGO_URL = 'https://newexperience.ir/Photo/logo.jpg';

export default function HomeScreen() {
  const webViewRef = useRef<WebView>(null);
  const canGoBackRef = useRef(false);

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [webKey, setWebKey] = useState(0);
  const [logoError, setLogoError] = useState(false);

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.65)).current;
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const glowScale = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1100,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glowScale, {
          toValue: 1.12,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowScale, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const spin = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    pulse.start();
    spin.start();

    const splashTimer = setTimeout(() => {
      setMinSplashDone(true);
    }, 2800);

    const timeoutTimer = setTimeout(() => {
      if (!loaded) setLoadError(true);
    }, 30000);

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(timeoutTimer);
      pulse.stop();
      spin.stop();
    };
  }, []);

  // Hide splash after website loads
  useEffect(() => {
    if (minSplashDone && (loaded || loadError)) {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setShowSplash(false);
      });
    }
  }, [minSplashDone, loaded, loadError]);

  // Android back button
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (canGoBackRef.current) {
          webViewRef.current?.goBack();
          return true;
        }
        return false;
      }
    );

    return () => subscription.remove();
  }, []);

  const retryLoading = () => {
    setLoadError(false);
    setLoaded(false);
    setProgress(0);
    setWebKey((key) => key + 1);
  };

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#07111F"
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Main website */}
        <View style={styles.webContainer}>
          <WebView
            key={webKey}
            ref={webViewRef}
            source={{ uri: WEBSITE_URL }}
            style={styles.webView}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            onLoadProgress={({ nativeEvent }) => {
              setProgress(nativeEvent.progress);
            }}
            onNavigationStateChange={(navState) => {
              canGoBackRef.current = navState.canGoBack;
            }}
            onLoadEnd={() => {
              setLoaded(true);
              setLoadError(false);
            }}
            onError={() => setLoadError(true)}
            onHttpError={({ nativeEvent }) => {
              if (nativeEvent.statusCode >= 500) {
                setLoadError(true);
              }
            }}
          />

          {/* Loading bar */}
          {!loaded && !loadError && !showSplash && (
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${Math.max(3, progress * 100)}%` },
                ]}
              />
            </View>
          )}

          {/* Internet error */}
          {loadError && !showSplash && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorIcon}>!</Text>
              <Text style={styles.errorTitle}>
                اتصال برقرار نشد
              </Text>
              <Text style={styles.errorText}>
                لطفاً اینترنت خود را بررسی کنید و دوباره تلاش کنید.
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={retryLoading}
                activeOpacity={0.8}
              >
                <Text style={styles.retryText}>تلاش مجدد</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Animated splash screen */}
        {showSplash && (
          <Animated.View
            style={[styles.splash, { opacity: splashOpacity }]}
          >
            {/* Background glow */}
            <Animated.View
              style={[
                styles.glow,
                { transform: [{ scale: glowScale }] },
              ]}
            />

            {/* Rotating ring */}
            <Animated.View
              style={[
                styles.ring,
                { transform: [{ rotate: spin }] },
              ]}
            />

            {/* Logo */}
            <Animated.View
              style={[
                styles.logoWrapper,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              {logoError ? (
                <View style={styles.logoFallback}>
                  <Text style={styles.fallbackText}>ت</Text>
                </View>
              ) : (
                <Image
                  source={{ uri: LOGO_URL }}
                  style={styles.logo}
                  resizeMode="contain"
                  onError={() => setLogoError(true)}
                />
              )}
            </Animated.View>

            <Animated.View style={{ opacity: logoOpacity }}>
              <Text style={styles.appName}>تجربه نوین</Text>
              <Text style={styles.englishName}>
                NEW EXPERIENCE
              </Text>
            </Animated.View>

            <View style={styles.loadingSection}>
              <ActivityIndicator
                size="small"
                color="#64B5FF"
              />
              <Text style={styles.loadingText}>
                در حال آماده‌سازی تجربه‌ای تازه...
              </Text>
            </View>

            <Text style={styles.versionText}>
              NEW EXPERIENCE
            </Text>
          </Animated.View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111F',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  splash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#07111F',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#124A83',
    opacity: 0.22,
  },
  ring: {
    position: 'absolute',
    width: 225,
    height: 225,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: 'rgba(91,175,255,0.35)',
    borderStyle: 'dashed',
  },
  logoWrapper: {
    width: 125,
    height: 125,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#47A7FF',
    shadowOpacity: 0.45,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#102C4D',
  },
  fallbackText: {
    fontSize: 65,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  appName: {
    marginTop: 35,
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  englishName: {
    marginTop: 9,
    color: '#75B9F5',
    fontSize: 12,
    letterSpacing: 5,
    textAlign: 'center',
  },
  loadingSection: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
    gap: 15,
  },
  loadingText: {
    color: '#AFC8E0',
    fontSize: 13,
  },
  versionText: {
    position: 'absolute',
    bottom: 35,
    color: '#52708F',
    fontSize: 9,
    letterSpacing: 4,
  },
  progressTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#DCE9F5',
  },
  progressBar: {
    height: 3,
    backgroundColor: '#258CEB',
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  errorIcon: {
    width: 55,
    height: 55,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#EAF3FC',
    color: '#258CEB',
    fontSize: 35,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    color: '#15283D',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  errorText: {
    color: '#718096',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 25,
  },
  retryButton: {
    marginTop: 25,
    backgroundColor: '#176FC0',
    paddingHorizontal: 38,
    paddingVertical: 14,
    borderRadius: 14,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
