"use client";
import { use, useEffect } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { PlatformChrome } from "@/components/PlatformChrome";
import { decks, isDeck } from "@/data/questions";

export default function OpenDeck({ params }: { params: Promise<{ deck: string }> }) {
  const { deck } = use(params);
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace(`/deck/${deck}`), 1200);
    return () => clearTimeout(t);
  }, [deck, router]);
  if (!isDeck(deck)) notFound();
  const title = decks[deck][0].title;
  return (
    <PlatformChrome>
      <div style={{ maxWidth: 460, margin: "80px auto 0", background: "var(--white)", border: "1px solid var(--line)", borderRadius: 4, padding: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Redirecting to Google Slides…</div>
        <div style={{ fontSize: 13, marginBottom: 12 }}>Opening {title}. Lecture Checks is in the side panel on the right.</div>
        <Link href={`/deck/${deck}`} style={{ fontSize: 12 }}>Not redirected? Open in Google Slides</Link>
      </div>
    </PlatformChrome>
  );
}
