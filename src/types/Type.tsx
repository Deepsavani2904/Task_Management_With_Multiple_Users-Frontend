export interface User {
  id: number
  name: string
  email: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled'

export interface Task {
  id: number
  title: string
  description?: string
  status: TaskStatus
  dueDate?: string
  userId: number
  assignedTo?: number
  creator?: User
  assignee?: User
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: number
  content: string
  taskId: number
  userId: number
  author?: User
  createdAt: string
  updatedAt: string
}

export interface FileItem {
  id: number
  taskId: number
  uploadedBy: number
  uploader?: User
  fileUrl: string
  fileName: string
  createdAt: string
  updatedAt: string
}

export interface Pagination {
  totalRecords: number
  totalPages: number
  currentPage: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface TasksResponse {
  data: Task[]
  pagination: Pagination
}

export interface FilesResponse {
  total: number
  remaining: number
  maxAllowed: number
  files: FileItem[]
}

export interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export interface AuthState {
  token: string | null
  user: User | null
}

export interface AuthUser {
  id: number
  name: string
  email: string
  createdAt?: string
  updatedAt?: string
}


export interface SidebarProps {
  open: boolean
  setOpen: (value: boolean) => void
}
