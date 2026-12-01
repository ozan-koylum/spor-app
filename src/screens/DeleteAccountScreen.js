
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { useAuth } from '../hooks/useAuth';
import { deleteAccount, signOut } from '../services/auth';

export default function DeleteAccountScreen({ navigation }) {
  const { user } = useAuth();

  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isConfirmed = confirmation.trim() === 'SİL';

  async function performDeletion() {
    if (!user || loading) return;

    setLoading(true);
    setErrorMessage('');

    try {
      await deleteAccount();

      // Sunucu hesabın silindiğini onayladı.
      // Yerel oturumu temizleyip misafir moduna dön.
      const { error: signOutError } = await signOut();

      if (signOutError) {
        console.log(
          'Yerel oturum temizlenemedi:',
          signOutError.message
        );
      }

      Alert.alert(
        'Hesap Silindi',
        'Hesabınız başarıyla silindi.'
      );
    } catch (error) {
      console.error(
        'Hesap silme hatası:',
        error.message
      );

      setErrorMessage(
        'Hesap silinemedi. Sunucu bağlantısını ve ' +
        'Edge Function durumunu kontrol edin.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDelete() {
    if (!user || !isConfirmed || loading) return;

    Alert.alert(
      'Hesabı Kalıcı Olarak Sil',
      'Hesabınızı kalıcı olarak silmek istediğinizden ' +
        'emin misiniz? Bu işlem geri alınamaz.',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Hesabı Sil',
          style: 'destructive',
          onPress: performDeletion,
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Hesabımı Sil
      </Text>

      <Text style={styles.description}>
        Hesabınızı kalıcı olarak silmek üzeresiniz.
        Bu işlem geri alınamaz.
      </Text>

      <View style={styles.warning}>
        <Text style={styles.warningTitle}>
          Dikkat!
        </Text>

        <Text style={styles.warningText}>
          Hesabınız silindiğinde bu hesapla tekrar
          giriş yapamazsınız. Hesabınıza bağlı verilerin
          silinmesi sunucu tarafında yönetilir.
        </Text>
      </View>

      <Text style={styles.label}>
        Devam etmek için aşağıya SİL yazın:
      </Text>

      <TextInput
        style={styles.input}
        placeholder="SİL"
        placeholderTextColor="#777777"
        autoCapitalize="characters"
        value={confirmation}
        onChangeText={setConfirmation}
        editable={!loading}
      />

      {!!errorMessage && (
        <Text style={styles.errorText}>
          {errorMessage}
        </Text>
      )}

      <Pressable
        style={[
          styles.deleteButton,
          (!isConfirmed || loading) &&
            styles.disabledButton,
        ]}
        onPress={handleDelete}
        disabled={!isConfirmed || !user || loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Hesabımı Kalıcı Olarak Sil
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.cancelText}>
          Vazgeç
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 24,
    justifyContent: 'center',
    gap: 18,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  description: {
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 23,
  },
  warning: {
    backgroundColor: '#291515',
    borderColor: '#AA3333',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  warningTitle: {
    color: '#FF6666',
    fontSize: 18,
    fontWeight: 'bold',
  },
  warningText: {
    color: '#DDCCCC',
    lineHeight: 22,
  },
  label: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#191919',
    borderColor: '#444444',
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    color: '#FFFFFF',
  },
  deleteButton: {
    backgroundColor: '#CC2222',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  errorText: {
    color: '#FF7777',
    textAlign: 'center',
  },
  cancelText: {
    color: '#AAAAAA',
    textAlign: 'center',
    padding: 10,
  },
});
