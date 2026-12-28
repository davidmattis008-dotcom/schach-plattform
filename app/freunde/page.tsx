import { SocialHub } from "@/components/social-hub";

export default function FriendsPage() {
  return (
    <main className="min-h-screen bg-white px-4 pb-28 pt-8 text-neutral-950 sm:px-8 sm:pb-28 sm:pt-12 md:pb-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Freunde</h1>
        </header>
        <SocialHub />
      </div>
    </main>
  );
}
