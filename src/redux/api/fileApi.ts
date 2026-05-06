import { apiSlice } from './apiSlice.ts'
import type { FilesResponse, FileItem, ApiResponse } from '../../types/Type'
import { showError, showSuccess } from '@/utils/appToast.tsx';

export const fileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFiles: builder.query<ApiResponse<FilesResponse>, number>({
      query: (taskId) => `/files/getFiles/${taskId}`,
      providesTags: (_result, _err, taskId) => [ { type: 'File', id: taskId } ],
    }),

    uploadFile: builder.mutation<ApiResponse<FilesResponse>, { taskId: number; files: File[] }>({
      query: ({ taskId, files }) => {
        const formData = new FormData()
        files.forEach((f) => formData.append('file', f))
        return {
          url: `/files/uploadFile/${taskId}`,
          method: 'POST',
          body: formData,
        }
      },
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'File', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
         showSuccess(res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Upload failed')
        }
      },
    }),

    updateFile: builder.mutation<
      ApiResponse<FileItem>,
      { fileId: number; taskId: number; file: File }
    >({
      query: ({ fileId, file }) => {
        const formData = new FormData()
        formData.append('file', file)
        return {
          url: `/files/updateFile/${fileId}`,
          method: 'PUT',
          body: formData,
        }
      },
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'File', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
          showSuccess(res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Failed to update file')
        }
      },
    }),

    deleteFile: builder.mutation<
      ApiResponse<{ message: string }>,
      { fileId: number; taskId: number }
    >({
      query: ({ fileId }) => ({
        url: `/files/deleteFile/${fileId}`,
        method: 'DELETE',
      }),
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'File', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
         showSuccess(res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Failed to delete file')
        }
      },
    }),
  }),
})

export const {
  useGetFilesQuery,
  useUploadFileMutation,
  useUpdateFileMutation,
  useDeleteFileMutation,
} = fileApi