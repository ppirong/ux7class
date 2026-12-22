export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <div className="h-16 bg-gray-800/60 rounded-lg w-64 mx-auto animate-pulse" />
          <div className="h-6 bg-gray-800/60 rounded w-96 max-w-full mx-auto animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto pt-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={`home-loading-stat-${index}`} className="space-y-3">
                <div className="w-16 h-16 rounded-full bg-gray-800/60 mx-auto animate-pulse" />
                <div className="h-6 bg-gray-800/60 rounded w-16 mx-auto animate-pulse" />
                <div className="h-4 bg-gray-800/60 rounded w-40 mx-auto animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`home-loading-card-${index}`}
                className="h-80 rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
