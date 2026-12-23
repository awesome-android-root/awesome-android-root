/**
 * Bounded-concurrency mapper shared by the build-time tools.
 *
 * Runs `work` over `items` with at most `limit` promises in flight and keeps
 * the results in input order. On the first failure no new items are started;
 * in-flight items are awaited to settlement (so callers can safely clean up
 * shared state such as a Pagefind index), then that first error is thrown.
 * Used where the underlying API is documented or verified to tolerate
 * concurrent calls (Pagefind `addHTMLFile`, the external link checker) so a
 * long list of independent awaits does not serialize the whole run.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`concurrency limit must be a positive integer, got ${limit}`)
  const results = new Array<R>(items.length)
  let next = 0
  let failed = false
  let firstError: unknown
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length && !failed) {
      const index = next++
      try {
        results[index] = await work(items[index]!, index)
      } catch (error) {
        // Stop starting new items, remember the first failure, and let the
        // other in-flight items settle before it is thrown below.
        if (!failed) { failed = true; firstError = error }
      }
    }
  })
  await Promise.all(workers)
  if (failed) throw firstError
  return results
}
