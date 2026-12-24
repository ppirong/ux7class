export default function UxEvaluationStoryListLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <section className="px-6 py-12">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="mx-auto h-10 w-64 animate-pulse rounded bg-gray-800/60" />
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`story-card-skeleton-${index}`}
                className="h-96 animate-pulse rounded-2xl border border-gray-700/50 bg-gray-900/50"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
