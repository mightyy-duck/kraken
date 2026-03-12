/**
 * Mocks a heavy database operation with cancellation support.
 * Simulates a task that takes ~5 seconds (50 steps of 100ms).
 */
async function heavyDatabaseTaskMock(signal: AbortSignal) {
  const totalSteps = 50;

  console.debug("⏳ [DB Mock] Starting heavy task...");

  for (let i = 1; i <= totalSteps; i++) {
    // 1. Check if the client disconnected or cancelled
    if (signal.aborted) {
      console.debug(
        `🛑 [DB Mock] Aborted at step ${i}/${totalSteps}. Cleaning up...`,
      );

      // In a real app, you'd perform rollbacks or delete temp files here
      const error = new Error("Request was cancelled by the user");

      error.name = "AbortError";
      throw error;
    }

    // 2. Simulate "Work" (e.g., processing a batch of rows)
    await new Promise((resolve) => setTimeout(resolve, 100));

    // 3. Optional: Log progress for debugging
    if (i % 10 === 0) {
      console.debug(`- [DB Mock] Progress: ${(i / totalSteps) * 100}%`);
    }
  }

  console.debug("✅ [DB Mock] Task completed successfully!");

  return {
    status: "success",
    data: Array.from({ length: 5 }, (_, i) => ({
      id: i,
      value: Math.random(),
    })),
  };
}

export { heavyDatabaseTaskMock as heavyDatabaseTask };
