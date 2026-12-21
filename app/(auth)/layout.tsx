import { ThemeToggle } from '@/components/ThemeToggle'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 pb-12 pt-24 sm:pt-20">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="mb-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary font-heading text-2xl font-bold text-primary-foreground shadow-md">
          K
        </div>
        <p className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Kala<span className="text-primary-text">Tugas</span>
        </p>
        <p className="mt-2 font-body text-base text-muted">
          Papan tugas &amp; catatan tenggat tugas kuliah
        </p>
      </div>

      <div className="w-full max-w-md">{children}</div>

      <footer className="mt-8 text-center font-body text-base text-muted">
        KalaTugas — Taklukkan setiap tenggat.
      </footer>
    </div>
  )
}
