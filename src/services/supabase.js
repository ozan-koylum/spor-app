import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const PLACEHOLDER_DEGERLER = new Set([
  'buraya_supabase_url_gelecek',
  'buraya_supabase_anon_key_gelecek',
  'your_supabase_url',
  'your_supabase_anon_key',
]);

const hamSupabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
const hamSupabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();

const urlGecerliMi =
  Boolean(hamSupabaseUrl) &&
  !PLACEHOLDER_DEGERLER.has(hamSupabaseUrl) &&
  /^https?:\/\//i.test(hamSupabaseUrl);

const keyGecerliMi =
  Boolean(hamSupabaseAnonKey) &&
  !PLACEHOLDER_DEGERLER.has(hamSupabaseAnonKey);

if (!urlGecerliMi || !keyGecerliMi) {
  console.error(
    '[Supabase Yapılandırma Uyarısı] EXPO_PUBLIC_SUPABASE_URL veya EXPO_PUBLIC_SUPABASE_ANON_KEY eksik ya da .env.example içerisindeki örnek (placeholder) değerde kalmış! ' +
      'Lütfen proje kök dizinindeki .env dosyasını geçerli Supabase proje bilgileriyle güncelleyip Expo sunucusunu yeniden başlatın.'
  );
}

// Modül importunun çökmemesi için geçersiz/eksik ortam değişkeni durumunda güvenli fallback kullanılır
const supabaseUrl = urlGecerliMi
  ? hamSupabaseUrl
  : 'https://yapilandirilmadi-placeholder.supabase.co';

const supabaseAnonKey = keyGecerliMi
  ? hamSupabaseAnonKey
  : 'yapilandirilmadi-placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Mobil ortamda uygulama ön plana geldiğinde oturum yenilemeyi başlat, arka planda durdur.
// Fast Refresh / HMR sırasında dinleyici birikmesini önlemek için tekil abonelik referansı saklanır.
const APPSTATE_ABONELIK_ANAHTARI = '__SPOR_APP_SUPABASE_APPSTATE_SUBSCRIPTION__';

if (Platform.OS !== 'web' && typeof AppState?.addEventListener === 'function') {
  if (globalThis[APPSTATE_ABONELIK_ANAHTARI]?.remove) {
    globalThis[APPSTATE_ABONELIK_ANAHTARI].remove();
  }

  if (AppState.currentState === 'active') {
    supabase.auth.startAutoRefresh();
  }

  globalThis[APPSTATE_ABONELIK_ANAHTARI] = AppState.addEventListener(
    'change',
    (yeniDurum) => {
      if (yeniDurum === 'active') {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    }
  );
}
