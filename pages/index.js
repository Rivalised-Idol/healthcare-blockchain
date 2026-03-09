import Link from "next/link";
import Layout from "../components/Layout";

export default function HomePage() {
  return (
    <Layout title="Healthcare Blockchain System">
      <div className="rounded-lg bg-white p-8 shadow">
        <h2 className="mb-4 text-2xl font-bold">Welcome</h2>
        <p className="mb-6">
          A simple healthcare records management system for patients and
          doctors.
        </p>

        <div className="flex gap-4">
          <Link
            href="/auth/login"
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Login
          </Link>

          <Link
            href="/auth/register"
            className="rounded bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Register
          </Link>
        </div>
      </div>
    </Layout>
  );
}
