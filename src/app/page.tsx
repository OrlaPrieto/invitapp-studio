import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#faf7f2] px-6 text-center text-stone-900">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-amber-800">
        InvitApp Studio
      </p>
      <h1 className="mt-3 font-serif text-4xl font-normal tracking-tight">
        Interactive Digital Invitations
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone-600">
        Modular platform for Weddings and Sweet 15 celebrations built with a headless engine, isolated theme plugins, and an admin studio.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/elena-and-mateo?guest=demo-martinez"
          className="inline-flex min-h-11 items-center rounded-full bg-stone-900 px-6 text-xs font-medium uppercase tracking-widest text-white hover:bg-stone-800"
        >
          Classic Demo
        </Link>
        <Link
          href="/valeria-and-alejandro?guest=travel-martinez"
          className="inline-flex min-h-11 items-center rounded-full border border-stone-300 bg-white px-6 text-xs font-medium uppercase tracking-widest text-stone-800 hover:bg-stone-100"
        >
          Travel Demo
        </Link>
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center rounded-full border border-stone-300 bg-white px-6 text-xs font-medium uppercase tracking-widest text-stone-800 hover:bg-stone-100"
        >
          Admin Panel
        </Link>
      </div>
    </main>
  );
}
