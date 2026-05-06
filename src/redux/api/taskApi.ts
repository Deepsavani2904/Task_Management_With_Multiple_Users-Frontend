import { apiSlice } from './apiSlice.ts'
import type { Task, TasksResponse, User, ApiResponse } from '../../types/Type'
import { showError, showSuccess } from '@/utils/appToast.tsx'

interface CreateTaskRequest {
  title: string
  description?: string
  status?: string
  dueDate?: string
}

interface UpdateTaskRequest extends Partial<CreateTaskRequest> { }
interface AssignTaskRequest { assignedTo: number }

export const taskApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query<ApiResponse<TasksResponse>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 } = {}) =>
        `/tasks/getTasks?page=${page}&limit=${limit}`,
      providesTags: (result) =>
        result
          ? [
            ...result.data.data.map(({ id }) => ({ type: 'Task' as const, id })),
            { type: 'Task', id: 'LIST' },
          ]
          : [ { type: 'Task', id: 'LIST' } ],
    }),

    getTask: builder.query<ApiResponse<Task>, number>({
      query: (taskId) => `/tasks/getTask/${taskId}`,
      providesTags: (_result, _err, id) => [{ type: 'Task', id } ],
    }),

    createTask: builder.mutation<ApiResponse<Task>, CreateTaskRequest>({
      query: (data) => ({ url: '/tasks/createTask', method: 'POST', body: data }),
      invalidatesTags: [ { type: 'Task', id: 'LIST' } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
          showSuccess( res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Failed to create task')
        }
      },
    }),

    updateTask: builder.mutation<ApiResponse<Task>, { taskId: number; data: UpdateTaskRequest }>({
      query: ({ taskId, data }) => ({
        url: `/tasks/updateTask/${taskId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _err, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
      ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
           const res = await queryFulfilled
         showSuccess(res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Failed to update task')
        }
      },
    }),

    deleteTask: builder.mutation<ApiResponse<{ message: string }>, number>({
      query: (taskId) => ({ url: `/tasks/deleteTask/${taskId}`, method: 'DELETE' }),
      invalidatesTags: [ { type: 'Task', id: 'LIST' } ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
           const res = await queryFulfilled
          showSuccess(res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Failed to delete task')
        }
      },
    }),

    assignTask: builder.mutation<ApiResponse<Task>, { taskId: number; data: AssignTaskRequest }>({
      query: ({ taskId, data }) => ({
        url: `/tasks/assignTask/${taskId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _err, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
      ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
         showSuccess(res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Failed to assign task')
        }
      },
    }),

    unassignTask: builder.mutation<ApiResponse<Task>, number>({
      query: (taskId) => ({ url: `/tasks/unassignTask/${taskId}`, method: 'PUT' }),
      invalidatesTags: (_result, _err, taskId) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
      ],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res =  await queryFulfilled
          showSuccess(res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Failed to unassign task')
        }
      },
    }),

    getUsersForAssign: builder.query<ApiResponse<User[]>, void>({
      query: () => '/tasks/getUsersForAssign',
    }),
  }),
})

export const {
  useGetTasksQuery,
  useGetTaskQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useAssignTaskMutation,
  useUnassignTaskMutation,
  useGetUsersForAssignQuery,
} = taskApi