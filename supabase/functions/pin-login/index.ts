// Sets up the staff account behind a PIN the first time that PIN is used.
// PINs live in public.staff_pins (service role only). The app then signs in
// with the account this creates; no session is handed out here.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const bodySchema = z.object({ pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits') });

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const pin = parsed.data.pin;

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { data: staff, error: staffError } = await admin
      .from('staff_pins')
      .select('pin, display_name, allowed_location, user_id')
      .eq('pin', pin)
      .maybeSingle();
    if (staffError) throw staffError;

    if (!staff) {
      // Slow down guessing
      await new Promise((r) => setTimeout(r, 1000));
      return json({ error: 'Wrong PIN' }, 401);
    }

    let userId: string | null = staff.user_id;

    if (!userId) {
      // Must match the email and password the app builds from the PIN (src/hooks/useAuth.tsx)
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: `pin-${pin}@pin.buzzybee.co.uk`,
        password: `buzzybee-pin-${pin}`,
        email_confirm: true,
        user_metadata: { display_name: staff.display_name },
      });
      if (createError || !created.user) throw createError ?? new Error('Could not create staff account');
      userId = created.user.id;
      const { error: linkError } = await admin.from('staff_pins').update({ user_id: userId }).eq('pin', pin);
      if (linkError) throw linkError;
    }

    const { error: profileError } = await admin
      .from('profiles')
      .update({ display_name: staff.display_name, allowed_location: staff.allowed_location })
      .eq('user_id', userId);
    if (profileError) throw profileError;

    return json({ ok: true });
  } catch (error) {
    console.error('pin-login error:', error);
    return json({ error: 'Sign-in failed' }, 500);
  }
});
