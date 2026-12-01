
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';

import { signUp } from '../services/auth';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleRegister() {
    if (loading) return;

    const normalizedEmail = email.trim();

    // Boş alan kontrolü
    if (!normalizedEmail || !password || !confirmPassword) {
      setMessage('Lütfen tüm alanları doldurun.');
      return;
    }

    // E-posta biçimi kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setMessage('Geçerli bir e-posta adresi girin.');
      return;
    }

    // Şifre kontrolü
    if (password.length < 6) {
      setMessage('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Şifreler eşleşmiyor.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await signUp(
        normalizedEmail,
        password
      );

      if (error) {
        setMessage('Kayıt hatası: ' + error.message);
        return;
      }

      if (data.session) {
        // AuthProvider oturumu algılayacak.
        setMessage('Kayıt başarılı!');
      } else {
        setMessage(
          'Kayıt isteğiniz alındı. E-posta doğrulaması gerekiyorsa gelen kutunuzu kontrol edin.'
        );
      }

      setPassword('');
      setConfirmPassword('');
    } catch (error) {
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
          <Text style={styles.title}>Kayıt Ol</Text>

          <TextInput
            style={styles.input}
            placeholder="E-posta"
            placeholderTextColor="#999999"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Şifre"
            placeholderTextColor="#999999"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Şifre Tekrar"
            placeholderTextColor="#999999"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            editable={!loading}
          />

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Kayıt Ol</Text>
            )}
          </Pressable>

          {!!message && (
            <Text style={styles.message}>{message}</Text>
          )}

          <Pressable
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.link}>
              Zaten hesabın var mı? Giriş Yap
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  message: {
    color: '#CCCCCC',
    textAlign: 'center',
  },
  link: {
    color: '#FF4444',
    textAlign: 'center',
    marginTop: 8,
  },
});
