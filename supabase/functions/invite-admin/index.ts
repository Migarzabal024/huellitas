// Edge Function: invita a una cuenta de admin nueva por email y la deja ya
// vinculada en la tabla `admins`, en un solo paso desde el panel "Equipo".
//
// Por qué una Edge Function y no el frontend: crear usuarios de Auth en
// nombre de otra persona (sin que esa persona complete un signup) requiere
// la service role key de Supabase, que nunca debe viajar al navegador (ver
// la nota de seguridad en el README). Esta función corre del lado del
// servidor de Supabase, así que es el único lugar seguro para usarla.
//
// Deploy (una sola vez, desde tu máquina con la Supabase CLI):
//   supabase functions deploy invite-admin
//   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<tu service role key>
// (SUPABASE_URL y SUPABASE_ANON_KEY ya están disponibles automáticamente
// para toda función de Supabase, no hace falta configurarlas a mano.)
//
// Quién la puede llamar: solo un usuario ya logueado como "Super admin"
// (se verifica acá mismo, del lado del servidor, antes de crear nada).

import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const { name, email, role } = await req.json();
    if (!name || !email || !role) {
      return new Response(JSON.stringify({ error: 'Faltan datos (nombre, email o rol).' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    // Verificamos que quien llama ya está logueado (manda su token en el
    // header Authorization; supabase.functions.invoke lo agrega solo).
    const authHeader = req.headers.get('Authorization') || '';
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
    } = await callerClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autenticado.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // A partir de acá usamos la service role key (solo en el servidor).
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const { data: callerAdmin } = await admin
      .from('admins')
      .select('role')
      .eq('auth_user_id', user.id)
      .single();
    if (callerAdmin?.role !== 'Super admin') {
      return new Response(JSON.stringify({ error: 'Solo un super admin puede invitar nuevos admins.' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Crea la cuenta de Auth y le manda a esa persona un email para que
    // elija su propia contraseña (no la inventamos nosotros).
    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email);
    if (inviteError) throw inviteError;

    const { data: row, error: rowError } = await admin
      .from('admins')
      .insert({ auth_user_id: invited.user.id, name, email, role, status: 'Activo' })
      .select()
      .single();
    if (rowError) throw rowError;

    return new Response(JSON.stringify({ admin: row }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Error inesperado.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
