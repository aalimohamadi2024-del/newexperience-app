
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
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

  const splashOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 7,
        tension: 35,
        useNativeDriver: true,
      }),
    ]).start();

    const splashTimer = setTimeout(() => {
      setMinSplashDone(true);
    }, 1900);

    const timeoutTimer = setTimeout(() => {
      if (!loaded) setLoadError(true);
    }, 30000);

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(timeoutTimer);
    };
  }, []);

  useEffect(() => {
    Animated.timing(progressWidth, {
      toValue: progress,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  useEffect(() => {
    if (minSplashDone && (loaded || loadError)) {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setShowSplash(false);
      });
    }
  }, [minSplashDone, loaded, loadError]);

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

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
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

          {loadError && !showSplash && (
            <View style={styles.errorContainer}>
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

        {showSplash && (
          <Animated.View
            style={[
              styles.splash,
              { opacity: splashOpacity },
            ]}
          >
            <View style={styles.topAccent} />

            <View style={styles.centerContent}>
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

              <Animated.View
                style={{ opacity: logoOpacity }}
              >
                <Text style={styles.appName}>
                  تجربه نوین
                </Text>
                <Text style={styles.englishName}>
                  NEW EXPERIENCE
                </Text>
              </Animated.View>
            </View>

            <View style={styles.bottomContent}>
              <View style={styles.loadingTrack}>
                <Animated.View
                  style={[
                    styles.loadingBar,
                    {
                      width: progressWidth.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['8%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>

              <View style={styles.loadingRow}>
                <ActivityIndicator
                  size="small"
                  color="#D71920"
                />
                <Text style={styles.loadingText}>
                  در حال آماده‌سازی...
                </Text>
              </View>
            </View>
          </Animated.View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: '#D71920',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 35,
  },
  logoWrapper: {
    width: 148,
    height: 148,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#D71920',
    shadowOpacity: 0.10,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: '#D71920',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontSize: 76,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  appName: {
    marginTop: 27,
    color: '#222222',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  englishName: {
    marginTop: 9,
    color: '#999999',
    fontSize: 11,
    letterSpacing: 4,
    textAlign: 'center',
  },
  bottomContent: {
    position: 'absolute',
    bottom: 45,
    left: 45,
    right: 45,
    alignItems: 'center',
  },
  loadingTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#F1F1F1',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 18,
  },
  loadingBar: {
    height: 4,
    backgroundColor: '#D71920',
    borderRadius: 5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#888888',
    fontSize: 12,
  },
  progressTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#F1F1F1',
  },
  progressBar: {
    height: 3,
    backgroundColor: '#D71920',
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  errorTitle: {
    color: '#222222',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  errorText: {
    color: '#777777',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 25,
  },
  retryButton: {
    marginTop: 25,
    backgroundColor: '#D71920',
    paddingHorizontal: 38,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
