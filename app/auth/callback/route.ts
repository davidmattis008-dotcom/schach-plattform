import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getSafeNextPath } from "@/lib/auth-next-path";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  if (searchParams.has("error") && !(tokenHash && type === "recovery")) {
    return NextResponse.redirect(new URL("/login?error=oauth", origin));
  }
  if (!code && (!tokenHash || type !== "recovery")) {
    return NextResponse.redirect(new URL("/forgot-password?error=invalid-link", origin));
  }

  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.redirect(new URL("/forgot-password?error=configuration", origin));
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      },
    },
  });
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Der OAuth-/Registrierungs-Callback konnte nicht abgeschlossen werden:", error);
      return NextResponse.redirect(new URL("/login?error=oauth", origin));
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error("Nach dem OAuth-Callback konnte kein Nutzer geladen werden:", userError);
      return NextResponse.redirect(new URL("/login?error=oauth", origin));
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) {
      console.error("Profil nach dem OAuth-Callback konnte nicht geprüft werden:", profileError);
      return NextResponse.redirect(new URL("/login?error=oauth", origin));
    }

    const nextPath = getSafeNextPath(searchParams.get("next"));
    const destination = profile
      ? nextPath
      : `/profile/setup?next=${encodeURIComponent(nextPath)}`;
    return NextResponse.redirect(new URL(destination, origin));
  } else if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
    if (error) return NextResponse.redirect(new URL("/forgot-password?error=invalid-link", origin));
    return NextResponse.redirect(new URL("/update-password", origin));
  }
  return NextResponse.redirect(new URL("/forgot-password?error=invalid-link", origin));
}
