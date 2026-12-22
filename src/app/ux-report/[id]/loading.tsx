export default function UxReportDetailLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6">
        <div className="h-8 bg-gray-800/60 rounded w-40 animate-pulse" />
        <div className="h-10 bg-gray-800/60 rounded w-72 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`report-loading-stat-${index}`}
              className="h-24 rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse"
            />
          ))}
        </div>
        <div className="h-40 rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse" />
        <div className="h-[60vh] rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse" />
      </div>
    </div>
  )
}
