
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

export default function ChangePasswordScreen({ navigation }) {
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleChangePassword() {
    if (loading || success) return;

    if (!user) {
      setMessage('Şifre değiştirmek için giriş yapmalısınız.');
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage('Lütfen tüm alanları doldurun.');
      return;
    }

    if (newPassword.length < 8) {
      setMessage('Yeni şifre en az 8 karakter olmalıdır.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage('Yeni şifreler eşleşmiyor.');
      return;
    }

    if (currentPassword === newPassword) {
      setMessage('Yeni şifre mevcut şifreden farklı olmalıdır.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      });

      if (error) {
        setMessage('Şifre değiştirilemedi: ' + error.message);
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setSuccess(true);
      setMessage('Şifreniz başarıyla değiştirildi.');
    } catch (error) {
      console.error('Şifre değiştirme hatası:', error.message);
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
          <Text style={styles.title}>Şifre Değiştir</Text>

          <Text style={styles.description}>
            Hesabının güvenliği için yeni bir şifre oluştur.
          </Text>

          {!success && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Mevcut şifre"
                placeholderTextColor="#999999"
                secureTextEntry
                autoComplete="current-password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                editable={!loading}
              />

              <TextInput
                style={styles.input}
                placeholder="Yeni şifre"
                placeholderTextColor="#999999"
                secureTextEntry
                autoComplete="new-password"
                value={newPassword}
                onChangeText={setNewPassword}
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
                style={[
                  styles.button,
                  loading && styles.disabledButton,
                ]}
                onPress={handleChangePassword}
                disabled={loading}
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
            <Text
              style={[
                styles.message,
                success && styles.successMessage,
              ]}
            >
              {message}
            </Text>
          )}

          <Pressable
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.link}>
              Profile Dön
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    color: '#FF7777',
    textAlign: 'center',
  },
  successMessage: {
    color: '#66DD99',
  },
  link: {
    color: '#FF4444',
    textAlign: 'center',
    marginTop: 10,
  },
});
