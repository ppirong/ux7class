export default function UxEvaluationRequestListSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] py-8 px-6 animate-pulse">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-2">
            <div className="h-8 bg-gray-700 rounded w-56"></div>
            <div className="h-4 bg-gray-700 rounded w-72"></div>
          </div>
          <div className="h-10 bg-gray-700 rounded w-40"></div>
        </div>

        <div className="space-y-4">
          <div className="text-right">
            <div className="h-4 bg-gray-700 rounded w-24 ml-auto"></div>
          </div>

          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm border rounded-lg"
            >
              <div className="p-6 pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="h-6 bg-gray-700 rounded w-64"></div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-700 rounded"></div>
                      <div className="h-4 bg-gray-700 rounded w-32"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-gray-700 rounded w-16 px-2 py-1"></div>
                </div>
              </div>

              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-700 rounded"></div>
                    <div className="h-4 bg-gray-700 rounded w-12"></div>
                    <div className="h-4 bg-gray-700 rounded w-24"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-700 rounded"></div>
                    <div className="h-4 bg-gray-700 rounded w-12"></div>
                    <div className="h-4 bg-gray-700 rounded w-40"></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="h-4 bg-gray-700 rounded w-full"></div>
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
