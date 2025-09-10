"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { 
  Building2, 
  Calendar, 
  MapPin, 
  Save, 
  Plus, 
  Trash2, 
  Settings,
  CheckCircle
} from "lucide-react";
import { 
  saveConstructionRecordsAction,
  getConstructionRecordsAction,
  deleteConstructionRecordAction 
} from "@/app/actions/contractor-actions";

export interface ConstructionRecord {
  id?: number;
  constructionYear: number | '';
  siteName: string;
  scope: string;
}

export interface ExistingConstructionRecord {
  id: number;
  contractorId: number;
  constructionYear: number;
  siteName: string;
  scope: string;
  displayOrder: number | null;
  createdAt: Date;
  updatedAt: Date;
}

interface ConstructionRecordsTabProps {
  contractorId?: number;
  isEditMode?: boolean;
  existingRecords?: ExistingConstructionRecord[];
}

// 빈 레코드 생성 함수를 컴포넌트 외부로 이동
const createEmptyRecord = (): ConstructionRecord => ({
  constructionYear: '',
  siteName: '',
  scope: ''
});

export default function ConstructionRecordsTab({ contractorId, isEditMode = false, existingRecords = [] }: ConstructionRecordsTabProps) {

  const [records, setRecords] = useState<ConstructionRecord[]>(() => 
    Array.from({ length: 10 }, () => createEmptyRecord())
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedData, setHasLoadedData] = useState(false);

  const loadExistingRecords = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('🔍 시공실적 로드 시작');
      
      // 기존 시공실적 데이터를 로드
      const result = await getConstructionRecordsAction();
      console.log('📄 시공실적 조회 결과:', result);
      
      if (result.success && result.records) {
        const existingRecords: ConstructionRecord[] = result.records.map(record => ({
          id: record.id,
          constructionYear: record.constructionYear,
          siteName: record.siteName,
          scope: record.scope
        }));
        
        console.log('✅ 변환된 시공실적 데이터:', existingRecords);
        
        // 시공연도 최신순으로 정렬
        const sortedRecords = existingRecords.sort((a, b) => {
          const yearA = Number(a.constructionYear);
          const yearB = Number(b.constructionYear);
          return yearB - yearA; // 내림차순 (최신년도가 위로)
        });
        
        console.log('📅 시공연도 최신순 정렬 완료:', sortedRecords);
        
        // 기존 데이터가 있으면 최소 10개 줄을 유지하면서 로드
        const totalRecords = Math.max(10, sortedRecords.length);
        const paddedRecords: ConstructionRecord[] = [...sortedRecords];
        
        // 10개 미만이면 빈 레코드로 채움
        while (paddedRecords.length < totalRecords) {
          paddedRecords.push(createEmptyRecord());
        }
        
        console.log('📋 최종 레코드 배열:', paddedRecords);
        setRecords(paddedRecords);
        setHasLoadedData(true);
        
        // 데이터 로드 성공 메시지
        if (existingRecords.length > 0) {
          toast.success(`${existingRecords.length}개의 시공실적을 불러왔습니다.`, {
            duration: 3000,
          });
        }
      } else {
        console.log('시공실적 없음 또는 조회 실패:', result.error);
        // 기존 데이터가 없으면 기본 10개 빈 줄 유지
        setHasLoadedData(true);
        toast.success("새로운 시공실적을 입력해주세요.", {
          description: "저장된 시공실적이 없습니다.",
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('시공실적 로드 오류:', error);
      toast.error("시공실적 데이터를 불러오는데 실패했습니다.", {
        description: "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 기존 데이터 로드
  useEffect(() => {
    console.log('🔄 useEffect 실행:', { contractorId, isEditMode, existingRecordsLength: existingRecords.length, hasLoadedData });
    
    if (isEditMode && !hasLoadedData) {
      // 편집 모드에서는 한 번만 서버에서 데이터 로드
      console.log('📞 편집 모드 - 서버에서 데이터 로드 시작');
      loadExistingRecords();
    } else if (!isEditMode && existingRecords.length > 0) {
      // 읽기 전용 모드에서는 전달받은 데이터 사용
      console.log('📋 읽기 전용 모드 - 전달받은 데이터 사용');
      const convertedRecords: ConstructionRecord[] = existingRecords.map(record => ({
        id: record.id,
        constructionYear: record.constructionYear,
        siteName: record.siteName,
        scope: record.scope
      }));
      setRecords(convertedRecords);
    } else if (!isEditMode && existingRecords.length === 0) {
      // 읽기 전용 모드인데 전달받은 데이터가 없는 경우
      console.log('📋 읽기 전용 모드 - 데이터 없음');
    }
  }, [contractorId, isEditMode, existingRecords, hasLoadedData, loadExistingRecords]);

  const handleRecordChange = (index: number, field: keyof ConstructionRecord, value: string | number) => {
    setRecords(prev => prev.map((record, i) => 
      i === index ? { ...record, [field]: value } : record
    ));
  };

  const handleYearChange = (index: number, value: string) => {
    // 숫자 또는 빈 문자열만 허용
    if (value === '' || /^\d{1,4}$/.test(value)) {
      const year = value === '' ? '' : parseInt(value);
      handleRecordChange(index, 'constructionYear', year);
    }
  };

  const addRows = () => {
    const newRows = Array.from({ length: 5 }, () => createEmptyRecord());
    setRecords(prev => [...prev, ...newRows]);
  };

  const deleteRow = async (index: number) => {
    const recordToDelete = records[index];
    
    // 빈 행인 경우 바로 로컬에서 삭제
    if (!recordToDelete.id || 
        recordToDelete.constructionYear === '' || 
        !recordToDelete.siteName.trim() || 
        !recordToDelete.scope.trim()) {
      if (records.length <= 1) {
        toast.warning("최소 1개의 행은 유지되어야 합니다.", {
          duration: 3000,
        });
        return;
      }
      
      setRecords(prev => prev.filter((_, i) => i !== index));
      toast.success("행이 삭제되었습니다.", {
        duration: 2000,
      });
      return;
    }

    // 저장된 시공실적인 경우 사용자에게 확인 요청
    toast.info("시공실적을 정말 삭제하시겠습니까?", {
      description: `${recordToDelete.constructionYear}년 ${recordToDelete.siteName}`,
      duration: 8000,
      action: {
        label: "삭제",
        onClick: async () => {
          try {
            const result = await deleteConstructionRecordAction(recordToDelete.id!);
            
            if (result.success) {
              // 성공 시 로컬 상태에서도 제거
              setRecords(prev => prev.filter((_, i) => i !== index));
              toast.success(result.message || "시공실적이 삭제되었습니다.", {
                duration: 3000,
              });
            } else {
              throw new Error(result.error || '삭제에 실패했습니다.');
            }
          } catch (error) {
            console.error('시공실적 삭제 오류:', error);
            const errorMessage = error instanceof Error ? error.message : '삭제 중 오류가 발생했습니다.';
            
            toast.error("시공실적 삭제에 실패했습니다.", {
              description: errorMessage,
              duration: 4000,
            });
          }
        }
      },
      cancel: {
        label: "취소",
        onClick: () => {
          toast.dismiss();
        }
      }
    });
  };



  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      // 빈 데이터가 아닌 레코드들만 필터링
      const validRecords = records.filter(record => 
        record.constructionYear !== '' && 
        record.siteName.trim() !== '' && 
        record.scope.trim() !== ''
      ).map(record => ({
        constructionYear: Number(record.constructionYear),
        siteName: record.siteName.trim(),
        scope: record.scope.trim()
      }));

      console.log('저장할 시공실적 데이터:', validRecords);
      
      // 실제 저장 로직
      const result = await saveConstructionRecordsAction(validRecords);
      
      if (result.success) {
        toast.success("시공실적이 성공적으로 저장되었습니다!", {
          description: `총 ${validRecords.length}개의 시공실적이 시공연도 최신순으로 정렬되어 저장되었습니다.`,
          duration: 3000,
        });
        
        // 저장 후 데이터 다시 로드하여 시공연도 최신순으로 정렬
        setHasLoadedData(false);
        await loadExistingRecords();
      } else {
        throw new Error(result.error || '저장에 실패했습니다.');
      }
      
    } catch (error) {
      console.error('시공실적 저장 오류:', error);
      const errorMessage = error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.';
      
      toast.error("시공실적 저장에 실패했습니다.", {
        description: errorMessage,
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="text-gray-400">시공실적 데이터 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 읽기 전용 모드 - 시공실적이 있을 때만 표시
  if (!isEditMode) {
    if (records.length === 0 || records.every(r => r.constructionYear === '' && r.siteName === '' && r.scope === '')) {
      return (
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 mr-3">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              시공실적
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-gray-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium text-gray-400">등록된 시공실적이 없습니다</h3>
                  <p className="text-gray-500 text-sm">시공업체가 추가한 시공실적을 확인해보세요</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    // 읽기 전용 시공실적 표시 (시공연도 최신순 정렬)
    const validRecords = records
      .filter(r => 
        r.constructionYear !== '' && r.siteName.trim() !== '' && r.scope.trim() !== ''
      )
      .sort((a, b) => Number(b.constructionYear) - Number(a.constructionYear));

    return (
      <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-white flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 mr-3">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              시공실적
            </div>
            <span className="text-sm text-slate-300 bg-slate-700/50 px-3 py-1 rounded-full border border-slate-600/50">
              총 {validRecords.length}건
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {validRecords.map((record, index) => (
              <div 
                key={index} 
                className="p-4 bg-slate-700/30 rounded-xl border border-slate-600/50 hover:border-slate-500/50 transition-all duration-200"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* 시공연도 */}
                  <div className="md:col-span-2 flex items-center">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3 h-3 text-blue-400 flex-shrink-0" />
                      <span className="text-blue-300 font-bold text-base md:text-lg">
                        {record.constructionYear}년
                      </span>
                    </div>
                  </div>
                  
                  {/* 시공현장명 */}
                  <div className="md:col-span-7">
                    <div className="flex items-start space-x-1.5">
                      <MapPin className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="text-white font-semibold text-base md:text-lg leading-tight">
                          {record.siteName}
                        </h3>
                      </div>
                    </div>
                  </div>
                  
                  {/* 시공범위 */}
                  <div className="md:col-span-3">
                    <div className="flex items-start space-x-1.5">
                      <Building2 className="w-3 h-3 text-orange-400 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300 font-medium text-sm md:text-base">
                        {record.scope}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 통계 정보 */}
          <div className="mt-8 pt-6 border-t border-slate-600/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-orange-400">{validRecords.length}</div>
                <div className="text-sm text-slate-400">총 시공실적</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {validRecords.length > 0 ? Math.min(...validRecords.map(r => Number(r.constructionYear))) : 0}
                </div>
                <div className="text-sm text-slate-400">최초 시공연도</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-400">
                  {validRecords.length > 0 ? Math.max(...validRecords.map(r => Number(r.constructionYear))) : 0}
                </div>
                <div className="text-sm text-slate-400">최근 시공연도</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center justify-between">
          <div className="flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-orange-400" />
            시공실적 관리
          </div>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
          {isSaving ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
              <span className="text-sm">저장 중...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Save className="w-3 h-3" />
              <span className="text-sm">시공실적 저장</span>
            </div>
          )}
        </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* 안내 메시지 */}
        <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Settings className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-100">
              <p className="font-medium mb-1">시공실적 입력 가이드</p>
              <ul className="space-y-1 text-blue-200/80">
                <li>• 시공연도는 4자리 숫자로 입력해주세요 (예: 2023)</li>
                <li>• 시공현장명은 구체적으로 입력해주세요 (예: 강남구 역삼동 아파트 리모델링)</li>
                <li>• 시공범위는 작업 내용을 간략히 입력해주세요 (예: 벽체 단열, 창호 교체)</li>
                <li>• 빈 행은 자동으로 제외되고 저장됩니다</li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                  <span>아이콘이 있는 실적은 저장된 데이터입니다</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 테이블 헤더 - 모바일에서 숨김 */}
        <div className="hidden md:grid grid-cols-12 gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-600">
          <div className="col-span-2 flex items-center text-gray-300 font-medium text-sm">
            <Calendar className="w-3 h-3 mr-1.5 text-blue-400 flex-shrink-0" />
            시공연도
          </div>
          <div className="col-span-7 flex items-center text-gray-300 font-medium text-sm">
            <MapPin className="w-3 h-3 mr-1.5 text-green-400 flex-shrink-0" />
            시공현장명
          </div>
          <div className="col-span-2 flex items-center text-gray-300 font-medium text-sm">
            <Building2 className="w-3 h-3 mr-1.5 text-orange-400 flex-shrink-0" />
            시공범위
          </div>
          <div className="col-span-1 text-center text-gray-300 font-medium text-xs">
            작업 · 상태
          </div>
        </div>

        {/* 테이블 내용 */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {records.map((record, index) => (
            <div key={index} className="p-3 bg-gray-800/30 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors">
              {/* 데스크톱 레이아웃 */}
              <div className="hidden md:grid md:grid-cols-12 gap-3">
                {/* 시공연도 */}
                <div className="col-span-2">
                  <Input
                    type="text"
                    placeholder="2023"
                    value={record.constructionYear}
                    onChange={(e) => handleYearChange(index, e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-center text-sm"
                    maxLength={4}
                  />
                </div>
                
                {/* 시공현장명 */}
                <div className="col-span-7">
                  <Input
                    placeholder="강남구 역삼동 아파트 리모델링"
                    value={record.siteName}
                    onChange={(e) => handleRecordChange(index, 'siteName', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-sm"
                  />
                </div>
                
                {/* 시공범위 */}
                <div className="col-span-2">
                  <Input
                    placeholder="벽체 단열, 창호 교체"
                    value={record.scope}
                    onChange={(e) => handleRecordChange(index, 'scope', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-sm"
                  />
                </div>
                
                {/* 삭제 버튼 및 저장 상태 아이콘 */}
                <div className="col-span-1 flex justify-center items-center space-x-1">
                  <Button
                    type="button"
                    onClick={() => deleteRow(index)}
                    variant="ghost"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20 p-1.5"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                  {record.id && (
                    <div className="flex items-center justify-center">
                      <div 
                        className="relative group cursor-help"
                        title="저장된 시공실적"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 drop-shadow-sm" />
                        <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse opacity-80" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 모바일 레이아웃 */}
              <div className="md:hidden space-y-3">
                {/* 헤더 영역 - 행 번호와 상태 */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-medium">#{index + 1}</span>
                  <div className="flex items-center space-x-2">
                    {record.id && (
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        <span className="text-xs text-emerald-400">저장됨</span>
                      </div>
                    )}
                    <Button
                      type="button"
                      onClick={() => deleteRow(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20 p-1.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* 시공연도 */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-3 h-3 text-blue-400 flex-shrink-0" />
                    <label className="text-xs font-medium text-gray-300">시공연도</label>
                  </div>
                  <Input
                    type="text"
                    placeholder="2023"
                    value={record.constructionYear}
                    onChange={(e) => handleYearChange(index, e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-sm"
                    maxLength={4}
                  />
                </div>

                {/* 시공현장명 */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-3 h-3 text-green-400 flex-shrink-0" />
                    <label className="text-xs font-medium text-gray-300">시공현장명</label>
                  </div>
                  <Input
                    placeholder="강남구 역삼동 아파트 리모델링"
                    value={record.siteName}
                    onChange={(e) => handleRecordChange(index, 'siteName', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-sm"
                  />
                </div>

                {/* 시공범위 */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <Building2 className="w-3 h-3 text-orange-400 flex-shrink-0" />
                    <label className="text-xs font-medium text-gray-300">시공범위</label>
                  </div>
                  <Input
                    placeholder="벽체 단열, 창호 교체"
                    value={record.scope}
                    onChange={(e) => handleRecordChange(index, 'scope', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 행 추가 버튼 */}
        <div className="flex justify-center pt-4">
          <Button
            type="button"
            onClick={addRows}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 text-sm"
          >
            <Plus className="w-3 h-3 mr-1.5" />
            5개 행 추가
          </Button>
        </div>

        {/* 통계 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
          <div className="bg-gray-800/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-400">{records.length}</div>
            <div className="text-sm text-gray-400">총 행 수</div>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-400">
              {records.filter(r => r.constructionYear !== '' && r.siteName.trim() !== '' && r.scope.trim() !== '').length}
            </div>
            <div className="text-sm text-gray-400">작성된 실적</div>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-orange-400">
              {records.filter(r => r.constructionYear !== '' || r.siteName.trim() !== '' || r.scope.trim() !== '').length}
            </div>
            <div className="text-sm text-gray-400">부분 작성</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
