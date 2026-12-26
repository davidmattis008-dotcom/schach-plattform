import Link from "next/link";
import { SocialHub } from "@/components/social-hub";

export default function FriendsPage() {
  return (
    <main className="min-h-screen bg-[#070809] px-4 py-8 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm text-neutral-400 underline underline-offset-4 hover:text-[#e7c95c]">← Übersicht</Link>
        <header className="mb-7 mt-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Freunde</h1>
        </header>
        <SocialHub />
      </div>
    </main>
  );
}
