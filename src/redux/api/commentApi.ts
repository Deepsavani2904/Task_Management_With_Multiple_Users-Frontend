import { apiSlice } from './apiSlice.ts'
import type { Comment, ApiResponse } from '../../types/Type'
import { showError, showSuccess } from '@/utils/appToast.tsx';

export const commentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getComments: builder.query<ApiResponse<Comment[]>, number>({
      query: (taskId) => `/comments/getComments/${taskId}`,
      providesTags: (_result, _err, taskId) => [ { type: 'Comment', id: taskId } ],
    }),

    addComment: builder.mutation<ApiResponse<Comment>, { taskId: number; content: string }>({
      query: ({ taskId, content }) => ({
        url: `/comments/addComment/${taskId}`,
        method: 'POST',
        body: { content },
      }),
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'Comment', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
          showSuccess( res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Failed to add comment')
        }
      },
    }),

    updateComment: builder.mutation<
      ApiResponse<Comment>,
      { commentId: number; taskId: number; content: string }
    >({
      query: ({ commentId, content }) => ({
        url: `/comments/updateComment/${commentId}`,
        method: 'PUT',
        body: { content },
      }),
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'Comment', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res =  await queryFulfilled
          showSuccess( res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Failed to update comment')
        }
      },
    }),

    deleteComment: builder.mutation<
      ApiResponse<{ message: string }>,
      { commentId: number; taskId: number }
    >({
      query: ({ commentId }) => ({
        url: `/comments/deleteComment/${commentId}`,
        method: 'DELETE',
      }),
      // invalidatesTags: (_result, _err, { taskId }) => [ { type: 'Comment', id: taskId } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
          showSuccess( res?.data?.message)
        } catch (err: any) {
           showError(err?.error?.data?.message || 'Failed to delete comment')
        }
      },
    }),
  }),
})

export const {
  useGetCommentsQuery,
  useAddCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = commentApi