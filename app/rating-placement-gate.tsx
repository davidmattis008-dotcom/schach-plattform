"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RatingPlacementGate() {
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    async function checkPlacement() {
      if (["/profile/setup", "/login", "/auth", "/forgot-password", "/update-password"].some((path) => pathname.startsWith(path))) return;
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user || !active) return;

        const { data: placement, error: placementError } = await supabase
          .from("player_rating_placements")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (placementError) throw placementError;
        if (placement || !active) return;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", user.id)
          .maybeSingle();
        if (profileError) throw profileError;
        if (!active) return;

        const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        const params = new URLSearchParams({ next: currentPath });
        if (profile?.username) params.set("step", "skill");
        window.location.replace(`/profile/setup?${params.toString()}`);
      } catch (error) {
        console.error("Die Spielstärke-Einstufung konnte nicht geprüft werden:", error);
      }
    }
    void checkPlacement();
    return () => { active = false; };
  }, [pathname]);

  return null;
}
