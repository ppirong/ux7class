import { notFound } from "next/navigation";
import { getContractorById } from "@/db/queries/contractors";
import { getPortfoliosByContractorId } from "@/db/queries/portfolios";
import { getConstructionRecordsByContractorId } from "@/db/queries/construction-records";
import ContractorProfile from "@/components/ContractorProfile";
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
    >
      <div className="container mx-auto px-4 py-2">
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
