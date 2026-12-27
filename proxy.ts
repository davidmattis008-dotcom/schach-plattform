import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function apiDenied(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

function unavailable(request: NextRequest) {
  const message = "Anmeldung ist vorübergehend nicht verfügbar.";
  if (request.nextUrl.pathname.startsWith("/api/")) return apiDenied(503, message);

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("error", "auth-unavailable");
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

function isPublicRoute(pathname: string) {
  return pathname === "/"
    || pathname === "/login"
    || pathname === "/forgot-password"
    || pathname === "/update-password"
    || pathname === "/impressum"
    || pathname === "/datenschutz"
    || pathname === "/installieren"
    || pathname === "/auth/register"
    || pathname === "/auth/callback"
    || pathname === "/sw.js"
    || pathname === "/api/auth/username-login"
    || pathname === "/api/auth/signout";
}

function isAllowedArchivedRoute(pathname: string) {
  return pathname === "/einstellungen"
    || pathname.startsWith("/einstellungen/")
    || pathname === "/api/account/delete";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (request.nextUrl.hostname === "schach-plattform.vercel.app") {
    const canonicalUrl = request.nextUrl.clone();
    canonicalUrl.protocol = "https:";
    canonicalUrl.hostname = "www.chesscage.com";
    canonicalUrl.port = "";
    return NextResponse.redirect(canonicalUrl, 308);
  }

  if (isPublicRoute(pathname)) return NextResponse.next();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    console.error("Anmeldestatus kann ohne Supabase-Konfiguration nicht geprüft werden.");
    return unavailable(request);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  let user;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError" && error.status !== 401 && error.status !== 403) {
      throw error;
    }
    user = data.user;
  } catch (error) {
    console.error("Supabase-Anmeldestatus konnte nicht geprüft werden:", error);
    return unavailable(request);
  }

  if (!user) {
    if (pathname.startsWith("/api/")) return apiDenied(401, "Anmeldung erforderlich.");
    const publicUrl = request.nextUrl.clone();
    publicUrl.pathname = "/";
    publicUrl.search = "";
    publicUrl.searchParams.set("auth", "required");
    publicUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(publicUrl);
  }

  const { data: archived, error: archiveError } = await supabase.rpc("get_my_account_archived");
  if (archiveError) {
    if (archiveError.code === "PGRST202") {
      console.warn("Kontoarchivierung ist noch nicht verfügbar; die Supabase-Migration wurde möglicherweise nicht angewendet.");
      return response;
    }
    console.error("Kontoarchivstatus konnte nicht geprüft werden:", archiveError);
    return unavailable(request);
  }

  if (archived === true && !isAllowedArchivedRoute(pathname)) {
    if (pathname.startsWith("/api/")) return apiDenied(403, "Dieses Konto ist archiviert.");
    const settingsUrl = request.nextUrl.clone();
    settingsUrl.pathname = "/einstellungen";
    settingsUrl.search = "";
    settingsUrl.searchParams.set("archiviert", "1");
    return NextResponse.redirect(settingsUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
