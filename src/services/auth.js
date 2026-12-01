
import { supabase } from './supabase';

export async function signUp(email, password) {
  return supabase.auth.signUp({
    email,
    password,
  });
}

export async function signIn(email, password) {
  return supabase.auth.signInWithPassword({
    email,
    password,
  });
}

export async function signOut() {
  return supabase.auth.signOut({
    scope: 'local',
  });
}



export async function resetPassword(email) {
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'sporapp://reset-password',
  });
}


export async function deleteAccount() {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }

  if (!sessionData.session) {
    throw new Error(
      'Hesap silmek için giriş yapmalısınız.'
    );
  }

  const { data, error } = await supabase.functions.invoke(
    'delete-account',
    {
      method: 'POST',
      headers: {
        Authorization:
          `Bearer ${sessionData.session.access_token}`,
      },
    }
  );

  if (error) {
    throw error;
  }

  if (data?.success !== true) {
    throw new Error(
      'Sunucudan hesap silme onayı alınamadı.'
    );
  }

  return data;
}


