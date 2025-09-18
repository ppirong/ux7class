/**
 * 견적 요청 목록 페이지용 스켈레톤 UI
 */

export default function QuoteRequestListSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] animate-pulse">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-7 bg-gray-700 rounded w-40"></div>
              <div className="h-4 bg-gray-700 rounded w-64"></div>
            </div>
            <div className="flex gap-3">
              <div className="h-10 bg-gray-700 rounded w-24"></div>
              <div className="h-10 bg-gray-700 rounded w-32"></div>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6 mb-8">
          <div className="h-5 bg-gray-700 rounded w-20 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="h-10 bg-gray-700 rounded w-full"></div>
            <div className="h-10 bg-gray-700 rounded w-full"></div>
            <div className="h-10 bg-gray-700 rounded w-full"></div>
            <div className="h-10 bg-gray-700 rounded w-full"></div>
          </div>
        </div>

        {/* Request List */}
        <div className="space-y-6">
          {[...Array(5)].map((_, index) => (
            <div 
              key={index} 
              className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6"
            >
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Main Content */}
                <div className="flex-1 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-6 bg-gray-700 rounded w-48"></div>
                      <div className="h-5 bg-gray-700 rounded w-16"></div>
                    </div>
                    <div className="h-5 bg-gray-700 rounded w-20"></div>
                  </div>

                  {/* Project Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <div className="h-3 bg-gray-700 rounded w-12"></div>
                      <div className="h-4 bg-gray-700 rounded w-20"></div>
                    </div>
                    <div className="space-y-1">
                      <div className="h-3 bg-gray-700 rounded w-16"></div>
                      <div className="h-4 bg-gray-700 rounded w-24"></div>
                    </div>
                    <div className="space-y-1">
                      <div className="h-3 bg-gray-700 rounded w-14"></div>
                      <div className="h-4 bg-gray-700 rounded w-28"></div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-full"></div>
                    <div className="h-4 bg-gray-700 rounded w-4/5"></div>
                    <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                  </div>

                  {/* Tags */}
                  <div className="flex gap-2">
                    <div className="h-5 bg-gray-700 rounded w-12"></div>
                    <div className="h-5 bg-gray-700 rounded w-16"></div>
                    <div className="h-5 bg-gray-700 rounded w-14"></div>
                  </div>
                </div>

                {/* Sidebar */}
                <div className="lg:w-64 space-y-4">
                  {/* Contact Info */}
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-700 rounded w-16"></div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-gray-700 rounded"></div>
                        <div className="h-3 bg-gray-700 rounded w-24"></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-gray-700 rounded"></div>
                        <div className="h-3 bg-gray-700 rounded w-32"></div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <div className="h-9 bg-gray-700 rounded w-full"></div>
                    <div className="h-9 bg-gray-700 rounded w-full"></div>
                  </div>

                  {/* Dates */}
                  <div className="pt-3 border-t border-gray-700/50 space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-700 rounded w-12"></div>
                      <div className="h-3 bg-gray-700 rounded w-16"></div>
                    </div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-700 rounded w-16"></div>
                      <div className="h-3 bg-gray-700 rounded w-20"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-12">
          <div className="flex gap-2">
            <div className="h-10 bg-gray-700 rounded w-10"></div>
            <div className="h-10 bg-gray-700 rounded w-10"></div>
            <div className="h-10 bg-gray-700 rounded w-10"></div>
            <div className="h-10 bg-gray-700 rounded w-10"></div>
            <div className="h-10 bg-gray-700 rounded w-10"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
