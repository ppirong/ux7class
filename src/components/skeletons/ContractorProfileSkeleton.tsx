/**
 * 시공업체 프로필 페이지용 스켈레톤 UI
 */

export default function ContractorProfileSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] animate-pulse">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Profile Image */}
            <div className="w-24 h-24 bg-gray-700 rounded-full flex-shrink-0"></div>
            
            {/* Company Info */}
            <div className="flex-1 space-y-4">
              <div className="h-8 bg-gray-700 rounded w-64"></div>
              <div className="h-5 bg-gray-700 rounded w-48"></div>
              <div className="h-4 bg-gray-700 rounded w-56"></div>
              
              {/* Category Badges */}
              <div className="flex gap-2">
                <div className="h-6 bg-gray-700 rounded w-16"></div>
                <div className="h-6 bg-gray-700 rounded w-20"></div>
                <div className="h-6 bg-gray-700 rounded w-18"></div>
              </div>
            </div>

            {/* Rating and Stats */}
            <div className="flex flex-col items-end space-y-2">
              <div className="h-6 bg-gray-700 rounded w-24"></div>
              <div className="h-4 bg-gray-700 rounded w-20"></div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg mb-8">
          <div className="flex border-b border-gray-700/50">
            <div className="h-12 bg-gray-700 rounded-t w-24 m-1"></div>
            <div className="h-12 bg-gray-700 rounded-t w-28 m-1"></div>
            <div className="h-12 bg-gray-700 rounded-t w-32 m-1"></div>
          </div>
          
          {/* Tab Content Area */}
          <div className="p-6">
            {/* Portfolio Grid Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-gray-800/50 border border-gray-700/30 rounded-lg p-4">
                  {/* Portfolio Image */}
                  <div className="h-48 bg-gray-700 rounded-lg mb-4"></div>
                  
                  {/* Portfolio Info */}
                  <div className="space-y-3">
                    <div className="h-5 bg-gray-700 rounded w-full"></div>
                    <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                    
                    {/* Tags */}
                    <div className="flex gap-2">
                      <div className="h-5 bg-gray-700 rounded w-12"></div>
                      <div className="h-5 bg-gray-700 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Info Section */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-6">
          <div className="h-6 bg-gray-700 rounded w-32 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-40"></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-32"></div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-48"></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-36"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
