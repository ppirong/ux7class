/**
 * 시공업체 그리드용 스켈레톤 UI (기존 LoadingGrid를 개선)
 */

export default function ContractorGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
      {[...Array(6)].map((_, index) => (
        <div 
          key={index} 
          className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6 shadow-xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-gray-700"></div>
              <div>
                <div className="h-5 bg-gray-700 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-24"></div>
              </div>
            </div>
            <div className="h-6 bg-gray-700 rounded w-12"></div>
          </div>

          {/* Badges */}
          <div className="flex space-x-2 mb-4">
            <div className="h-6 bg-gray-700 rounded w-16"></div>
            <div className="h-6 bg-gray-700 rounded w-20"></div>
          </div>

          {/* Description */}
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-700 rounded w-1/2"></div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-700 rounded"></div>
              <div>
                <div className="h-4 bg-gray-700 rounded w-12 mb-1"></div>
                <div className="h-3 bg-gray-700 rounded w-16"></div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-700 rounded"></div>
              <div>
                <div className="h-4 bg-gray-700 rounded w-16 mb-1"></div>
                <div className="h-3 bg-gray-700 rounded w-12"></div>
              </div>
            </div>
          </div>

          {/* Portfolio Count */}
          <div className="p-3 bg-gray-800/50 rounded-lg mb-4">
            <div className="flex justify-between">
              <div className="h-4 bg-gray-700 rounded w-24"></div>
              <div className="h-4 bg-gray-700 rounded w-20"></div>
            </div>
          </div>

          {/* Button */}
          <div className="h-10 bg-gray-700 rounded-lg w-full"></div>
        </div>
      ))}
    </div>
  );
}
