export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="h-10 bg-gray-800/60 rounded w-56 animate-pulse" />
        <div className="h-5 bg-gray-800/60 rounded w-80 animate-pulse" />
        <div className="flex gap-2">
          <div className="h-10 bg-gray-800/60 rounded w-28 animate-pulse" />
          <div className="h-10 bg-gray-800/60 rounded w-40 animate-pulse" />
        </div>
        <div className="h-72 rounded-xl border border-gray-700/50 bg-gray-900/50 animate-pulse" />
      </div>
    </div>
  )
}
