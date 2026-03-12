// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white text-center dark:bg-black">
      <div className="p-8">
        <h1 className="text-6xl font-bold text-black dark:text-white md:text-9xl">
          404
        </h1>
        <h2 className="mt-4 text-2xl font-semibold text-black dark:text-white md:text-4xl">
          Page Not Found
        </h2>
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 md:text-lg">
          Sorry, we couldn’t find the page you’re looking for.
        </p>
        <Link
          className="mt-8 inline-block rounded-lg bg-black px-6 py-3 font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          href="/"
        >
          Go back home
        </Link>
      </div>
    </div>
  );
}
