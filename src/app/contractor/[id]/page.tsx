import { notFound } from "next/navigation";
import { getContractorById } from "@/db/queries/contractors";
import { getPortfoliosByContractorId } from "@/db/queries/portfolios";
import ContractorProfile from "@/components/ContractorProfile";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ContractorPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

export default async function ContractorPage({ params, searchParams }: ContractorPageProps) {
  const resolvedParams = await params;
  const contractorId = parseInt(resolvedParams.id, 10);
  
  if (isNaN(contractorId)) {
    notFound();
  }

  const [contractor, portfolios] = await Promise.all([
    getContractorById(contractorId),
    getPortfoliosByContractorId(contractorId)
  ]);

  if (!contractor) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* 돌아가기 버튼 */}
      <div className="mb-6">
        <Link href="/">
          <Button variant="outline" className="gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>
            돌아가기
          </Button>
        </Link>
      </div>

      {/* 시공업체 프로필 */}
      <ContractorProfile 
        contractor={contractor} 
        portfolios={portfolios}
        initialTab={(await searchParams).tab || "질문답변"}
      />
    </div>
  );
}
