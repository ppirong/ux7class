import Link from "next/link"

export default function UxEvaluationStorySection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-gradient-to-br from-teal-600/20 via-blue-600/20 to-purple-600/20 rounded-3xl p-12 border border-gray-700/50 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            UX 평가 스토리
          </h2>
          <div className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto space-y-3">
            <p>
              UX 평가 기준, 같은 분야 웹사이트의 UX 비교 평가스토리 등 다양한 스토리를 제공합니다
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/ux-evaluation-stories"
              prefetch
              className="inline-flex items-center justify-center bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl w-full sm:w-auto"
            >
              UX 평가 스토리 보기
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
