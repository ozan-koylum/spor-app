
import { useEffect, useRef, useState } from 'react';

import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { useAuth } from './src/hooks/useAuth';
import { supabase } from './src/services/supabase';
import { signOut } from './src/services/auth';

import AntrenmanScreen from './src/screens/AntrenmanScreen';
import MuscleReelsScreen from './src/screens/MuscleReelsScreen';
import ProfilScreen from './src/screens/ProfilScreen';
import TakvimScreen from './src/screens/TakvimScreen';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import DeleteAccountScreen from './src/screens/DeleteAccountScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabIcons = {
  Takvim: 'calendar-outline',
  Antrenman: 'barbell-outline',
  Profil: 'person-outline',
};

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
  },
};

// Misafir kullanıcı için profil görünümü
function GuestProfile({ navigation }) {
  return (
    <View style={styles.guestContainer}>
      <Ionicons
        name="person-circle-outline"
        size={64}
        color="#999999"
      />

      <Text style={styles.guestTitle}>
        Profil
      </Text>

      <Text style={styles.guestDescription}>
        Profilinizi görüntülemek için giriş yapmalısınız.
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => {
          navigation.getParent()?.navigate('Login');
        }}
      >
        <Text style={styles.buttonText}>
          Giriş Yap
        </Text>
      </Pressable>
    </View>
  );
}

// Profil sekmesi: misafir veya oturum açmış kullanıcı
function ProfileTab({ navigation }) {
  const { session } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      const { error } = await signOut();

      if (error) {
        console.error('Çıkış hatası:', error.message);
      }
    } catch (error) {
      console.error(
        'Beklenmeyen çıkış hatası:',
        error.message
      );
    } finally {
      setSigningOut(false);
    }
  }

  if (!session) {
    return <GuestProfile navigation={navigation} />;
  }

  return (
    <View style={styles.profileContainer}>
      <View style={styles.profileContent}>
        <ProfilScreen navigation={navigation} />
      </View>

      <Pressable
        style={styles.changePasswordButton}
        onPress={() => {
          navigation.getParent()?.navigate('ChangePassword');
        }}
      >
        <Text style={styles.buttonText}>
          Şifre Değiştir
        </Text>
      </Pressable>

      <Pressable
        style={styles.deleteAccountButton}
        onPress={() => {
          navigation.getParent()?.navigate('DeleteAccount');
        }}
      >
        <Text style={styles.deleteAccountText}>
          Hesabımı Sil
        </Text>
      </Pressable>

      <Pressable
        style={[
          styles.logoutButton,
          signingOut && styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={signingOut}
      >
        {signingOut ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Çıkış Yap
          </Text>
        )}
      </Pressable>
    </View>
  );
}

// Mevcut uygulamanın alt sekmeleri
function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Antrenman"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: '#FF0000',
        tabBarInactiveTintColor: '#999999',
        tabBarStyle: styles.tabBar,

        tabBarIcon: ({ color }) => (
          <Ionicons
            name={tabIcons[route.name]}
            size={24}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="Takvim"
        component={TakvimScreen}
      />

      <Tab.Screen
        name="Antrenman"
        component={AntrenmanScreen}
      />

      <Tab.Screen
        name="Profil"
        component={ProfileTab}
      />
    </Tab.Navigator>
  );
}

// Şifre kurtarma bağlantısının parametrelerini okur
function getRecoveryParams(url) {
  try {
    const parsedUrl = new URL(url);

    if (
      parsedUrl.protocol !== 'sporapp:' ||
      parsedUrl.hostname !== 'reset-password'
    ) {
      return null;
    }

    const hashParams = new URLSearchParams(
      parsedUrl.hash.replace(/^#/, '')
    );

    const queryParams = new URLSearchParams(
      parsedUrl.search.replace(/^\?/, '')
    );

    const getParam = (name) =>
      hashParams.get(name) ?? queryParams.get(name);

    return {
      accessToken: getParam('access_token'),
      refreshToken: getParam('refresh_token'),
      type: getParam('type'),
      error: getParam('error'),
    };
  } catch {
    return null;
  }
}

// Authentication ve uygulama navigasyonu
function AppNavigator() {
  const { session, loading } = useAuth();

  const navigationRef = useNavigationContainerRef();

  const [recoveryReady, setRecoveryReady] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [navigationReady, setNavigationReady] = useState(false);

  const handledLinks = useRef(new Set());

  useEffect(() => {
    let active = true;

    async function handleDeepLink(url) {
      if (!url || handledLinks.current.has(url)) {
        return;
      }

      const params = getRecoveryParams(url);

      if (!params) {
        return;
      }

      handledLinks.current.add(url);

      if (active) {
        setRecoveryReady(false);
        setLinkError('');
      }

      if (params.error) {
        if (active) {
          setLinkError(
            'Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş.'
          );
        }
        return;
      }

      if (
        params.type !== 'recovery' ||
        !params.accessToken ||
        !params.refreshToken
      ) {
        if (active) {
          setLinkError(
            'Geçerli bir şifre sıfırlama bağlantısı bulunamadı.'
          );
        }
        return;
      }

      try {
        const { error } = await supabase.auth.setSession({
          access_token: params.accessToken,
          refresh_token: params.refreshToken,
        });

        if (error) {
          if (active) {
            setLinkError(
              'Bağlantı doğrulanamadı. Yeni bir sıfırlama bağlantısı isteyin.'
            );
          }
          return;
        }

        if (active) {
          setLinkError('');
          setRecoveryReady(true);
        }
      } catch (error) {
        console.error(
          'Deep linking hatası:',
          error.message
        );

        if (active) {
          setLinkError(
            'Şifre sıfırlama bağlantısı işlenemedi.'
          );
        }
      }
    }

    // Uygulama açıkken gelen bağlantıyı dinle
    const subscription = Linking.addEventListener(
      'url',
      ({ url }) => {
        handleDeepLink(url);
      }
    );

    // Uygulama bağlantıyla başlatıldığında
    Linking.getInitialURL()
      .then(handleDeepLink)
      .catch((error) => {
        console.error(
          'Başlangıç bağlantısı okunamadı:',
          error.message
        );
      });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  // Kurtarma bağlantısı doğrulanınca şifre ekranını aç
  useEffect(() => {
    if (
      recoveryReady &&
      !loading &&
      navigationReady &&
      navigationRef.isReady()
    ) {
      navigationRef.navigate('ResetPassword');
    }
  }, [
    recoveryReady,
    loading,
    navigationReady,
    navigationRef,
  ]);

  function handleRecoveryComplete() {
    setRecoveryReady(false);
    setLinkError('');
    handledLinks.current.clear();
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#FF0000"
        />

        <Text style={styles.loadingText}>
          Oturum kontrol ediliyor...
        </Text>
      </View>
    );
  }

  return (
    <>
      {!!linkError && (
        <Text style={styles.linkError}>
          {linkError}
        </Text>
      )}

      <NavigationContainer
        ref={navigationRef}
        theme={theme}
        onReady={() => setNavigationReady(true)}
      >
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
          />

          <Stack.Screen
            name="MuscleReels"
            component={MuscleReelsScreen}
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />

          {!session && (
            <>
              <Stack.Screen
                name="Login"
                component={LoginScreen}
              />

              <Stack.Screen
                name="Register"
                component={RegisterScreen}
              />

              <Stack.Screen
                name="ForgotPassword"
                component={ForgotPasswordScreen}
              />
            </>
          )}

          {session && (
            <>
              <Stack.Screen
                name="ChangePassword"
                component={ChangePasswordScreen}
              />

              <Stack.Screen
                name="DeleteAccount"
                component={DeleteAccountScreen}
              />
            </>
          )}

          {recoveryReady && (
            <Stack.Screen name="ResetPassword">
              {(props) => (
                <ResetPasswordScreen
                  {...props}
                  onComplete={handleRecoveryComplete}
                />
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={styles.container}
        >
          <StatusBar style="light" />
          <AppNavigator />
        </SafeAreaView>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },

  tabBar: {
    backgroundColor: '#191919',
    borderTopWidth: 0,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    margin: 24,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },

  loadingText: {
    color: '#FFFFFF',
    marginTop: 12,
  },

  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },

  guestTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },

  guestDescription: {
    color: '#999999',
    textAlign: 'center',
  },

  button: {
    backgroundColor: '#FF0000',
    padding: 15,
    borderRadius: 10,
    minWidth: 180,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  profileContainer: {
    flex: 1,
  },

  profileContent: {
    flex: 1,
  },

  changePasswordButton: {
    backgroundColor: '#252525',
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },

  deleteAccountButton: {
    backgroundColor: '#191919',
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },

  deleteAccountText: {
    color: '#FF5555',
    fontWeight: 'bold',
  },

  logoutButton: {
    backgroundColor: '#AA0000',
    padding: 14,
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  linkError: {
    color: '#FF6666',
    textAlign: 'center',
    padding: 10,
    backgroundColor: '#191919',
  },
});
