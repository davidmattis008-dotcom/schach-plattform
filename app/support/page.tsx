export default function SupportPage() {
  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[#38291b] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7 mt-6">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Support</h1>
        </header>
        <p className="text-sm text-[#59452f]">
          Ansprechpartner per E-Mail:{" "}
          <a href="mailto:support@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">support@chesscage.com</a>
        </p>
      </div>
    </main>
  );
}
