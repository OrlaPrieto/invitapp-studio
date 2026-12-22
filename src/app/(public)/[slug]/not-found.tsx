import Link from 'next/link';

export default function InvitationNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#faf7f2] px-6 text-center text-stone-800">
      <p className="text-xs uppercase tracking-[0.25em] text-stone-500">404</p>
      <h1 className="mt-2 font-serif text-3xl">Invitación no disponible</h1>
      <p className="mt-2 max-w-sm text-sm text-stone-600">
        El enlace puede haber expirado, estar en preparación o ya no encontrarse público.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-full border border-stone-300 px-5 text-xs uppercase tracking-widest text-stone-700"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
