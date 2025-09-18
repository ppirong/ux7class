'use client'

import { useState } from 'react'
import { LoadingButton } from '@/components/LoadingButton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { deleteQuoteRequestAction } from '@/app/actions/quote-request-actions'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'

interface DeleteQuoteRequestDialogProps {
  requestId: string
  projectName: string
}

export default function DeleteQuoteRequestDialog({
  requestId,
  projectName,
}: DeleteQuoteRequestDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    
    try {
      await deleteQuoteRequestAction(requestId)
      // 성공 시 리다이렉트되므로 여기에 도달하지 않음
    } catch (error) {
      console.error('삭제 오류:', error)
      
      // NEXT_REDIRECT 오류는 정상적인 리다이렉트이므로 무시
      if (error instanceof Error && 'digest' in error && typeof error.digest === 'string' && error.digest.includes('NEXT_REDIRECT')) {
        return // 정상적인 리다이렉트
      }
      
      // 실제 오류만 처리
      toast.error(error instanceof Error ? error.message : '삭제 중 오류가 발생했습니다.')
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <LoadingButton 
          variant="outline" 
          size="sm" 
          className="border-red-600/30 text-red-400 hover:bg-red-600/10 hover:border-red-500"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          삭제
        </LoadingButton>
      </DialogTrigger>
      <DialogContent className="bg-gray-900 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white">견적 요청 삭제</DialogTitle>
          <DialogDescription className="text-gray-400">
            정말로 이 견적 요청을 삭제하시겠습니까?
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-red-600/10 border border-red-600/30 rounded-lg p-4">
            <p className="text-red-400 font-medium mb-2">삭제할 견적 요청:</p>
            <p className="text-white font-semibold">{projectName}</p>
            <p className="text-gray-400 text-sm mt-2">
              ⚠️ 이 작업은 되돌릴 수 없습니다.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <LoadingButton
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={isDeleting}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
            useGlobalLoading={false}
          >
            취소
          </LoadingButton>
          <LoadingButton
            variant="destructive"
            onClick={handleDelete}
            localLoading={isDeleting}
            loadingText="삭제 중..."
            className="bg-red-600 hover:bg-red-700"
            useGlobalLoading={false}
          >
            삭제
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
