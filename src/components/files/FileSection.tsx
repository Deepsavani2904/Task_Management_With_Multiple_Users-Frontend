import { useRef, useState } from 'react'
import {
  useGetFilesQuery,
  useUploadFileMutation,
  useUpdateFileMutation,
  useDeleteFileMutation,
} from '../../redux/api/fileApi'
import { useAppSelector } from '../../hooks/useRedux'
import DeleteConfirmModal from '../modals/DeleteConfirmModal'
import type { FileItem } from '../../types/Type'
import LiveBadge from '@/utils/LiveBadge'

interface FilesSectionProps {
  taskId: number
  taskOwnerId: number
}

const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext ?? '')) {
    return (
      <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    )
  }
  if (ext === 'pdf') {
    return (
      <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    )
  }
  return (
    <svg className="w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  )
}


const FilesSection = ({ taskId, taskOwnerId }: FilesSectionProps) => {
  const currentUser = useAppSelector((s) => s.auth.user)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const updateFileInputRef = useRef<HTMLInputElement>(null)
  const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null)
  const [fileToUpdate, setFileToUpdate] = useState<FileItem | null>(null)
  const [isDragging, setIsDragging] = useState(false)


  const { data, isLoading } = useGetFilesQuery(taskId)
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation()
  const [updateFile] = useUpdateFileMutation()
  const [deleteFile, { isLoading: deleting }] = useDeleteFileMutation()

  const filesData = data?.data
  const files = filesData?.files ?? []
  const remaining = filesData?.remaining ?? 3
  const maxAllowed = filesData?.maxAllowed ?? 3

  const handleUpload = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return
    await uploadFile({ taskId, files: Array.from(selectedFiles) })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleUpdate = async (selectedFile: File | null) => {
    if (!selectedFile || !fileToUpdate) return
    await updateFile({ fileId: fileToUpdate.id, taskId, file: selectedFile })
    setFileToUpdate(null)
    if (updateFileInputRef.current) updateFileInputRef.current.value = ''
  }

  const handleDelete = async () => {
    if (!fileToDelete) return
    await deleteFile({ fileId: fileToDelete.id, taskId })
    setFileToDelete(null)
  }

  const canManageFile = (file: FileItem) =>
    file.uploadedBy === currentUser?.id || currentUser?.id === taskOwnerId

  return (
    <div>
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
          />
        </svg>
        Files
        <span className="text-stone-500 text-sm font-normal">
          ({files.length}/{maxAllowed})
        </span>
        <LiveBadge />
      </h3>

      {remaining > 0 && (
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center mb-4 transition-all cursor-pointer ${
            isDragging
              ? 'border-orange-500 bg-orange-500/10'
              : 'border-stone-700 hover:border-stone-500 bg-stone-800/50'
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleUpload(e.dataTransfer.files)
          }}
        >
          <svg className="w-8 h-8 text-stone-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>

          {uploading ? (
            <div className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-orange-400" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <p className="text-stone-400 text-sm">Uploading…</p>
            </div>
          ) : (
            <>
              <p className="text-stone-300 text-sm font-medium">
                Drop files here or click to upload
              </p>
              <p className="text-stone-500 text-xs mt-1">
                Images, PDF, CSV · Max 10 MB · {remaining} slot{remaining !== 1 ? 's' : ''} remaining
              </p>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.csv"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-14 bg-stone-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <p className="text-stone-500 text-sm text-center py-4">
          No files attached yet
        </p>
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-3 p-3 bg-stone-800 rounded-lg border border-stone-700 group"
            >
              {getFileIcon(file.fileName)}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{file.fileName}</p>
                {file.uploader && (
                  <p className="text-stone-500 text-xs">by {file.uploader.name}</p>
                )}
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-md hover:bg-stone-700 text-stone-400 hover:text-white transition-colors"
                  title="Download"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                </a>

                {canManageFile(file) && (
                  <>
                    <button
                      onClick={() => {
                        setFileToUpdate(file)
                        updateFileInputRef.current?.click()
                      }}
                      className="p-1.5 rounded-md hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
                      title="Replace"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                    </button>

                    <button
                      onClick={() => setFileToDelete(file)}
                      className="p-1.5 rounded-md hover:bg-red-500/20 text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <input
        ref={updateFileInputRef}
        type="file"
        accept="image/*,.pdf,.csv"
        className="hidden"
        onChange={(e) => handleUpdate(e.target.files?.[0] ?? null)}
      />

      <DeleteConfirmModal
        open={!!fileToDelete}
        onClose={() => setFileToDelete(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete File"
        description={`Delete "${fileToDelete?.fileName}"? This cannot be undone.`}
      />
    </div>
  )
}

export default FilesSection