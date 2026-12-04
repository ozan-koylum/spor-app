import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  });
}

function resolveSupabaseKey(jsonEnvName: string, singleEnvName: string, legacyEnvName: string): string | null {
  const rawJson = Deno.env.get(jsonEnvName);
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (typeof parsed?.default === 'string' && parsed.default.trim().length > 0) {
        return parsed.default.trim();
      }
      for (const val of Object.values(parsed ?? {})) {
        if (typeof val === 'string' && val.trim().length > 0) {
          return val.trim();
        }
      }
    } catch {
      // JSON parse basarisiz olursa tekil/klasik degiskenlere fallback yap
    }
  }

  const singleVal = Deno.env.get(singleEnvName);
  if (singleVal && singleVal.trim().length > 0) {
    return singleVal.trim();
  }

  const legacyVal = Deno.env.get(legacyEnvName);
  if (legacyVal && legacyVal.trim().length > 0) {
    return legacyVal.trim();
  }

  return null;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { success: false, error: 'Yalnızca POST metodu desteklenir.' },
      405,
      { Allow: 'POST, OPTIONS' }
    );
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const bearerMatch = authHeader.match(/^Bearer\s+(.*)$/i);
    const token = bearerMatch ? bearerMatch[1].trim() : '';

    if (!token || token.startsWith('sb_publishable_')) {
      return jsonResponse({ success: false, error: 'Yetkisiz istek.' }, 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
    const publishableKey = resolveSupabaseKey(
      'SUPABASE_PUBLISHABLE_KEYS',
      'SUPABASE_PUBLISHABLE_KEY',
      'SUPABASE_ANON_KEY'
    );
    const secretKey = resolveSupabaseKey(
      'SUPABASE_SECRET_KEYS',
      'SUPABASE_SECRET_KEY',
      'SUPABASE_SERVICE_ROLE_KEY'
    );

    if (!supabaseUrl || !publishableKey || !secretKey) {
      console.error('delete-account: Eksik ortam degiskeni (URL veya API anahtarlari).');
      return jsonResponse({ success: false, error: 'Sunucu yapılandırma hatası.' }, 500);
    }

    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const {
      data: { user },
      error: userError,
    } = await authClient.auth.getUser(token);

    if (userError || !user?.id) {
      return jsonResponse({ success: false, error: 'Geçersiz oturum.' }, 401);
    }

    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);

    if (deleteError) {
      console.error('delete-account deleteUser hatasi:', deleteError.message);
      return jsonResponse({ success: false, error: 'Hesap silinemedi.' }, 500);
    }

    return jsonResponse({ success: true }, 200);
  } catch (err) {
    console.error('delete-account beklenmeyen hata:', err instanceof Error ? err.message : String(err));
    return jsonResponse({ success: false, error: 'Beklenmeyen sunucu hatası.' }, 500);
  }
});
