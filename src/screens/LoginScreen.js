
import { useState } from 'react';
import {
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  View,
} from 'react-native';

import { signIn } from '../services/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleLogin() {
    if (loading) return;

    const normalizedEmail = email.trim();

    // Boş alan kontrolü
    if (!normalizedEmail || !password) {
      setMessage('E-posta ve şifre alanlarını doldurun.');
      return;
    }

    // Temel e-posta biçimi kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setMessage('Geçerli bir e-posta adresi girin.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      // Supabase giriş işlemi
      const { error } = await signIn(normalizedEmail, password);

      if (error) {
        setMessage('Giriş başarısız. E-posta veya şifre hatalı olabilir.');
        return;
      }

      // Başarılı girişte AuthProvider oturumu güncelleyecek.
      // App.js Login ekranını kaldırıp ana sekmelere dönecek.

    } catch (error) {
      console.log('Giriş hatası:', error.message);
      setMessage('Bağlantı hatası. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.title}>Giriş Yap</Text>

          <TextInput
            style={styles.input}
            placeholder="E-posta"
            placeholderTextColor="#999999"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Şifre"
            placeholderTextColor="#999999"
            secureTextEntry
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
            editable={!loading}
          />

          <Pressable
            style={[
              styles.button,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Giriş Yap
              </Text>
            )}
          </Pressable>

          {!!message && (
            <Text style={styles.error}>{message}</Text>
          )}

          <Pressable
            onPress={() => navigation.navigate('Register')}
            disabled={loading}
          >
            <Text style={styles.registerLink}>
              Hesabın yok mu? Kayıt Ol
            </Text>
          </Pressable>

<Pressable
  onPress={() => navigation.navigate('ForgotPassword')}
  disabled={loading}
>
  <Text style={styles.forgotLink}>
    Şifremi Unuttum
  </Text>
</Pressable>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
    forgotLink: {
  color: '#AAAAAA',
  textAlign: 'center',
  marginTop: 8,
  fontSize: 14,
},
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  form: {
    gap: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#191919',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 10,
    padding: 15,
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: '#FF0000',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  error: {
    color: '#FF6666',
    textAlign: 'center',
  },
  registerLink: {
    color: '#FF4444',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
});
