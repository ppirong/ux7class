import { notFound } from "next/navigation";
import { getContractorById } from "@/db/queries/contractors";
import { getPortfoliosByContractorId } from "@/db/queries/portfolios";
import { getConstructionRecordsByContractorId } from "@/db/queries/construction-records";
import ContractorProfile from "@/components/ContractorProfile";
import ContractorNavigation from "@/components/ContractorNavigation";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";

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

  const [contractor, portfolios, constructionRecords] = await Promise.all([
    getContractorById(contractorId),
    getPortfoliosByContractorId(contractorId),
    getConstructionRecordsByContractorId(contractorId)
  ]);

  if (!contractor) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const currentTab = resolvedSearchParams.tab;

  return (
    <BreadcrumbWrapper 
      pageName="contractor-profile"
      breadcrumbItem={defaultBreadcrumbItems.contractorProfile(
        contractorId, 
        contractor.businessName, 
        currentTab
      )}
      enableTabTracking={true}
      className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* 업체 프로필 네비게이션 */}
        <ContractorNavigation contractorId={contractorId} />
        
        {/* 시공업체 프로필 */}
        <ContractorProfile 
          contractor={contractor} 
          portfolios={portfolios}
          constructionRecords={constructionRecords}
          initialTab={currentTab || "업체 정보"}
        />
      </div>
    </BreadcrumbWrapper>
  );
}
