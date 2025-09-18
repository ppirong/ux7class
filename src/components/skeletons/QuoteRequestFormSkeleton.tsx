/**
 * 견적 요청 생성/수정 폼용 스켈레톤 UI
 */

export default function QuoteRequestFormSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] animate-pulse">
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Form Container */}
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-8">
          <div className="space-y-8">
            {/* Form Title */}
            <div className="text-center space-y-2">
              <div className="h-8 bg-gray-700 rounded w-48 mx-auto"></div>
              <div className="h-4 bg-gray-700 rounded w-80 mx-auto"></div>
            </div>

            {/* Personal Info Section */}
            <div className="space-y-6">
              <div className="h-6 bg-gray-700 rounded w-28"></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-12"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-20"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-16"></div>
                <div className="h-10 bg-gray-700 rounded w-full"></div>
              </div>
            </div>

            {/* Project Info Section */}
            <div className="space-y-6">
              <div className="h-6 bg-gray-700 rounded w-36"></div>
              
              {/* Project Name */}
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-28"></div>
                <div className="h-10 bg-gray-700 rounded w-full"></div>
              </div>

              {/* Category and Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-20"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-24"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-20"></div>
                <div className="h-10 bg-gray-700 rounded w-full"></div>
              </div>

              {/* Area and Budget */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-16"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-20"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
              </div>

              {/* Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-24"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-28"></div>
                  <div className="h-10 bg-gray-700 rounded w-full"></div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-32"></div>
                <div className="h-32 bg-gray-700 rounded w-full"></div>
              </div>
            </div>

            {/* Requirements Section */}
            <div className="space-y-6">
              <div className="h-6 bg-gray-700 rounded w-24"></div>
              
              {/* Checkboxes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-gray-700 rounded"></div>
                    <div className="h-4 bg-gray-700 rounded w-32"></div>
                  </div>
                ))}
              </div>

              {/* Additional Requirements */}
              <div className="space-y-2">
                <div className="h-4 bg-gray-700 rounded w-36"></div>
                <div className="h-24 bg-gray-700 rounded w-full"></div>
              </div>
            </div>

            {/* File Upload Section */}
            <div className="space-y-6">
              <div className="h-6 bg-gray-700 rounded w-32"></div>
              
              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-8">
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 bg-gray-700 rounded mx-auto"></div>
                  <div className="space-y-2">
                    <div className="h-5 bg-gray-700 rounded w-40 mx-auto"></div>
                    <div className="h-4 bg-gray-700 rounded w-56 mx-auto"></div>
                  </div>
                  <div className="h-10 bg-gray-700 rounded w-28 mx-auto"></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row gap-4 pt-6 border-t border-gray-700/50">
              <div className="h-12 bg-gray-700 rounded w-20"></div>
              <div className="h-12 bg-gray-700 rounded flex-1"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
