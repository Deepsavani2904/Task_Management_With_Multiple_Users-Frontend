import { apiSlice } from './apiSlice'
import { setCredentials } from '../slices/authSlice'
import { showError, showSuccess } from '@/utils/appToast'

interface RegisterRequest {
  name: string
  email: string
  password: string
}

interface LoginRequest {
  email: string
  password: string
}

interface AuthUser {
  id: number
  name: string
  email: string
}

interface AuthResponse {
  success: boolean
  statusCode: number
  message: string
  data: {
    user: AuthUser
    token: string
  }
}

interface RegisterResponse {
  success: boolean
  statusCode: number
  message: string
  data: {
    user: AuthUser
  }
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (data) => ({
        url: '/users/register',
        method: 'POST',
        body: data,
      }),

      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const res = await queryFulfilled
          showSuccess(res?.data?.message)
        } catch (error) {
          showError("Registration failed ")
        }
      },
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (data) => ({
        url: '/users/login',
        method: 'POST',
        body: data,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled

          dispatch(
            setCredentials({
              user: data.data.user,
              token: data.data.token,
            })
          )

          showSuccess(data?.message)
        } catch (error) {
          showError("Invalid email or password ")
        }
      },
    }),
  }),
})

export const { useRegisterMutation, useLoginMutation } = authApi