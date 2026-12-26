import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function errorResponse(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return errorResponse(403, "Ungültige Anfrage.");
  }

  let body: { password?: unknown; confirmation?: unknown };
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Ungültige Anfrage.");
  }
  if (
    typeof body.password !== "string"
    || body.password.length < 1
    || body.password.length > 1024
    || body.confirmation !== "LÖSCHEN"
  ) {
    return errorResponse(400, "Passwort und Bestätigung sind erforderlich.");
  }

  let sessionClient;
  try {
    sessionClient = await createSupabaseServerClient();
  } catch (error) {
    console.error("Kontolöschung konnte nicht initialisiert werden:", error);
    return errorResponse(503, "Die Kontolöschung ist vorübergehend nicht verfügbar.");
  }

  const { data: { user }, error: authError } = await sessionClient.auth.getUser();
  if (authError || !user) return errorResponse(401, "Anmeldung erforderlich.");
  if (!user.email) return errorResponse(400, "Für dieses Konto ist keine E-Mail-Adresse hinterlegt.");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
    console.error("Kontolöschung benötigt die serverseitige Supabase-Servicekonfiguration.");
    return errorResponse(503, "Die Kontolöschung ist vorübergehend nicht verfügbar.");
  }

  const verifier = createClient(supabaseUrl, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error: passwordError } = await verifier.auth.signInWithPassword({
    email: user.email,
    password: body.password,
  });
  if (passwordError) return errorResponse(400, "Das aktuelle Passwort ist nicht korrekt.");

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Supabase konnte das Konto nicht löschen:", deleteError);
    return errorResponse(503, "Das Konto konnte nicht gelöscht werden. Bitte versuche es später erneut.");
  }

  let avatarCleanupPending = false;
  try {
    const bucket = admin.storage.from("profile-avatars");
    const paths: string[] = [];
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await bucket.list(user.id, { limit: 100, offset });
      if (error) throw error;
      const files = (data ?? []).filter((entry) => entry.id !== null);
      paths.push(...files.map((entry) => `${user.id}/${entry.name}`));
      if (!data || data.length < 100) break;
    }

    for (let offset = 0; offset < paths.length; offset += 100) {
      const { error } = await bucket.remove(paths.slice(offset, offset + 100));
      if (error) throw error;
    }
  } catch (error) {
    avatarCleanupPending = true;
    console.error("Profilbilddateien konnten nach der Kontolöschung nicht vollständig entfernt werden:", error);
  }

  try {
    const { error: signOutError } = await sessionClient.auth.signOut({ scope: "local" });
    if (signOutError) {
      console.error("Lokale Sitzung konnte nach der Kontolöschung nicht entfernt werden:", signOutError);
    }
  } catch (error) {
    console.error("Lokale Sitzung konnte nach der Kontolöschung nicht entfernt werden:", error);
  }

  return NextResponse.json(
    { deleted: true, avatarCleanupPending },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
