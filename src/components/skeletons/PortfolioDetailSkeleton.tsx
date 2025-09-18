/**
 * 포트폴리오 상세 페이지용 스켈레톤 UI
 */

export default function PortfolioDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] animate-pulse">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-8 mb-8">
          <div className="space-y-6">
            {/* Title and Category */}
            <div className="space-y-4">
              <div className="h-8 bg-gray-700 rounded w-3/4"></div>
              <div className="flex gap-2">
                <div className="h-6 bg-gray-700 rounded w-16"></div>
                <div className="h-6 bg-gray-700 rounded w-20"></div>
              </div>
            </div>
            
            {/* Project Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-16"></div>
                <div className="h-5 bg-gray-700 rounded w-24"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-20"></div>
                <div className="h-5 bg-gray-700 rounded w-32"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-18"></div>
                <div className="h-5 bg-gray-700 rounded w-28"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6 mb-8">
          <div className="h-6 bg-gray-700 rounded w-32 mb-6"></div>
          
          {/* Main Image */}
          <div className="h-96 bg-gray-700 rounded-lg mb-4"></div>
          
          {/* Thumbnail Grid */}
          <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="h-20 bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>

        {/* Description Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6 mb-8">
          <div className="h-6 bg-gray-700 rounded w-24 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            <div className="h-4 bg-gray-700 rounded w-4/5"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>

        {/* Contractor Info Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6">
          <div className="h-6 bg-gray-700 rounded w-32 mb-6"></div>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gray-700 rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-700 rounded w-48"></div>
              <div className="h-4 bg-gray-700 rounded w-32"></div>
            </div>
            <div className="h-10 bg-gray-700 rounded w-24"></div>
          </div>
          
          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-gray-700 rounded"></div>
              <div className="h-4 bg-gray-700 rounded w-40"></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-gray-700 rounded"></div>
              <div className="h-4 bg-gray-700 rounded w-36"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
