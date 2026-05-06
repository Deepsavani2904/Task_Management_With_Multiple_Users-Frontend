import { apiSlice } from './apiSlice'
import type { AuthUser } from '../../types/Type'
import { showError, showSuccess } from '@/utils/appToast'

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

interface UpdateProfileRequest {
  name: string
}

export const profileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getProfile: builder.query<ApiResponse<AuthUser>, void>({
      query: () => '/profile/getUserProfile',
      providesTags: [ 'Profile' ],
    }),

    updateProfile: builder.mutation<ApiResponse<AuthUser>, UpdateProfileRequest>({
      query: (body) => ({
        url: '/profile/updateUserProfile',
        method: 'PUT',
        body,
      }),
      invalidatesTags: [ 'Profile' ],

      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
         showSuccess(res?.data?.message)
        } catch (err: any) {
          showError(err?.error?.data?.message || 'Update failed')
        }
      },
    }),

  }),
})

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
} = profileApi