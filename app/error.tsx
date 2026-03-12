// app/error.tsx
"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // You can log the error to a service like Sentry or LogRocket here
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white text-center dark:bg-black">
      <div className="p-8">
        <h1 className="text-6xl font-bold text-black dark:text-white md:text-9xl">
          Oops!
        </h1>
        <h2 className="mt-4 text-2xl font-semibold text-black dark:text-white md:text-4xl">
          Something went wrong.
        </h2>
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 md:text-lg">
          An unexpected error occurred. Please try again.
        </p>
        <button
          className="mt-8 inline-block rounded-lg bg-black px-6 py-3 font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          onClick={() => reset()}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
