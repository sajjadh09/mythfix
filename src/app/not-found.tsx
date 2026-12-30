import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center px-6 py-16 bg-[#faf8f3] text-[#152420]">
        <main className="max-w-lg text-center surface-card p-8 sm:p-10">
          <h1 className="text-3xl font-semibold mb-3">Page not found</h1>
          <p className="text-[#4a5954] mb-6">
            We could not find that health guide. Please return to the home page
            to browse all categories.
          </p>
          <Link
            href="/en"
            className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#0e6359] text-white font-semibold hover:bg-[#0a4a42] transition-colors"
          >
            Go to home page
          </Link>
        </main>
      </body>
    </html>
  );
}
