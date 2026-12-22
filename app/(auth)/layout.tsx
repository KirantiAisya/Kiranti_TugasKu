export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Login memakai split-screen sendiri; halaman auth lain mengatur shell-nya masing-masing.
  return <div className="min-h-screen">{children}</div>
}
