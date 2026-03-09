export default function Layout({
  title = "Healthcare Blockchain System",
  children,
}) {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <header className="bg-blue-700 text-white shadow">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
