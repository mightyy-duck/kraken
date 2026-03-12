// /utils/api.ts

/**
 * A type to standardize successful responses.
 */
type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  duration: number; // We'll include the duration in the response!
};

/**
 * A type to standardize error responses.
 */
export type ApiErrorResponse = {
  success: false;
  error: string;
  duration: number;
};

/**
 * The response type our function will return.
 */
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/**
 * Our new, wrapped fetch function that includes timing and error handling.
 */
export const fetchWithTiming = async <T = any>(
  // We can use the same arguments as the original fetch
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<ApiResponse<T>> => {
  // 1. Start the timer
  const startTime = performance.now();

  try {
    // revalidate in 3 minutes
    const revalidateMins = 5,
      revalidateSecs = 60;
    const response = await fetch(input, {
      ...init,
      next: { revalidate: revalidateMins * revalidateSecs },
    });

    // 2. Handle HTTP errors (e.g., 404, 500)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // 3. Parse the JSON
    const data = await response.json();

    // 4. Stop the timer and calculate duration
    const endTime = performance.now();
    const duration = endTime - startTime;

    console.debug(`[API] SUCCESS: ${input} (${duration.toFixed(2)} ms)`);

    // 5. Return a standardized, successful response
    return {
      success: true,
      data: data,
      duration: duration,
    };
  } catch (err) {
    // 6. Stop the timer and calculate duration even on failure
    const endTime = performance.now();
    const duration = endTime - startTime;

    let errorMessage = "An unexpected error occurred";

    if (err instanceof Error) {
      errorMessage = err.message;
    }

    console.error(
      `[API] FAILED: ${input} (${duration.toFixed(2)} ms) - ${errorMessage}`,
    );

    // 7. Return a standardized, error response
    return {
      success: false,
      error: errorMessage,
      duration: duration,
    };
  }
};
