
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

import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';

export default function ResetPasswordScreen({ navigation }) {
  const { session } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleUpdatePassword() {
    if (loading || success) return;

    if (!session) {
      setMessage(
        'Şifre sıfırlama oturumu bulunamadı. ' +
        'Lütfen yeni bir sıfırlama bağlantısı isteyin.'
      );
      return;
    }

    if (!password || !confirmPassword) {
      setMessage('Lütfen tüm alanları doldurun.');
      return;
    }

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
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        setMessage('Şifre güncellenemedi: ' + error.message);
        return;
      }

      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
      setMessage('Şifreniz başarıyla güncellendi.');
    } catch (error) {
      console.error('Şifre güncelleme hatası:', error.message);
      setMessage('Beklenmeyen bir hata oluştu.');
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
            Yeni Şifre Belirle
          </Text>

          <Text style={styles.description}>
            Hesabın için yeni bir şifre oluştur.
          </Text>

          {!success && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Yeni şifre"
                placeholderTextColor="#999999"
                secureTextEntry
                autoComplete="new-password"
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />

              <TextInput
                style={styles.input}
                placeholder="Yeni şifre tekrar"
                placeholderTextColor="#999999"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
              />

              <Pressable
                style={styles.button}
                onPress={handleUpdatePassword}
                disabled={loading || !session}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>
                    Şifremi Güncelle
                  </Text>
                )}
              </Pressable>
            </>
          )}

          {!!message && (
            <Text style={styles.message}>
              {message}
            </Text>
          )}

          {success && (
            <Text style={styles.description}>
              Yeni şifrenizle giriş yapabilirsiniz.
            </Text>
          )}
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
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 22,
  },
});
