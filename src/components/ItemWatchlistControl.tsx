"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { WatchlistToggleButton } from "@/components/WatchlistForms";
import { createBrowserClient } from "@/lib/supabase/browser";

export function ItemWatchlistControl({ urlName }: { urlName: string }) {
  const [authState, setAuthState] = useState<
    { status: "anonymous" } | { status: "authenticated"; isWatchlisted: boolean }
  >({ status: "anonymous" });

  useEffect(() => {
    let active = true;
    const supabase = createBrowserClient();

    async function syncState() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;

      if (!session?.user) {
        setAuthState({ status: "anonymous" });
        return;
      }

      const { data } = await supabase
        .from("watchlist")
        .select("url_name")
        .eq("url_name", urlName)
        .maybeSingle();

      if (!active) return;
      setAuthState({ status: "authenticated", isWatchlisted: Boolean(data) });
    }

    void syncState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void syncState();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [urlName]);

  if (authState.status === "authenticated") {
    return (
      <WatchlistToggleButton
        urlName={urlName}
        isWatchlisted={authState.isWatchlisted}
        onToggled={(next) => setAuthState({ status: "authenticated", isWatchlisted: next })}
      />
    );
  }

  return (
    <Link
      href={`/login?next=${encodeURIComponent(`/items/${urlName}`)}`}
      className="desk-interactive inline-flex min-h-10 items-center rounded bg-cyan px-4 text-xs font-semibold text-void hover:bg-cyan-bright"
    >
      Sign in to pin
    </Link>
  );
}
