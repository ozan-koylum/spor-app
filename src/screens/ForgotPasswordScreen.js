
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';

import { resetPassword } from '../services/auth';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleResetPassword() {
    if (loading) return;

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setMessage('Lütfen e-posta adresinizi girin.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setMessage('Geçerli bir e-posta adresi girin.');
      return;
    }

console.log('resetPassword tipi:', typeof resetPassword);


    setLoading(true);
    setMessage('');

    try {
      const { error } = await resetPassword(normalizedEmail);

      if (error) {
        setMessage('İstek gönderilemedi: ' + error.message);
        return;
      }

      setMessage(
        'E-posta adresiniz için bir hesap varsa şifre sıfırlama bağlantısı gönderilecektir. Gelen kutunuzu ve spam klasörünüzü kontrol edin.'
      );
    
} catch (error) {
  console.error('Şifre sıfırlama hatası:', error);

  setMessage(
    'Beklenmeyen hata: ' +
    (error?.message || String(error))
  );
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
          <Text style={styles.title}>
            Şifremi Unuttum
          </Text>

          <Text style={styles.description}>
            Şifre sıfırlama bağlantısı almak için
            e-posta adresinizi girin.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="E-posta adresiniz"
            placeholderTextColor="#999999"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Sıfırlama Bağlantısı Gönder
              </Text>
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
              Giriş ekranına dön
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
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  description: {
    color: '#999999',
    textAlign: 'center',
    lineHeight: 22,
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
    fontSize: 15,
    fontWeight: 'bold',
  },
  message: {
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 21,
  },
  link: {
    color: '#FF4444',
    textAlign: 'center',
    marginTop: 10,
  },
});
