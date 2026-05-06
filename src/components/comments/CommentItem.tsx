import { useState } from 'react'
import { useUpdateCommentMutation, useDeleteCommentMutation } from '@/redux/api/commentApi'
import { Button } from '@/components/ui/button'
import type { Comment } from '@/types/Type'

const formatRelative = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

const CommentItem = ({
  comment,
  taskId,
  currentUserId,
}: {
  comment: Comment
  taskId: number
  currentUserId: number
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)

  const [updateComment, { isLoading: updating }] = useUpdateCommentMutation()
  const [deleteComment, { isLoading: deleting }] = useDeleteCommentMutation()

  const isOwner = comment.userId === currentUserId

  const handleUpdate = async () => {
    if (!editContent.trim()) return
    await updateComment({
      commentId: comment.id,
      taskId,
      content: editContent.trim(),
    })
    setIsEditing(false)
  }

  return (
    <div className="flex gap-3 group">
      <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
        <span className="text-orange-400 text-xs font-semibold">
          {(comment.author?.name || 'U').charAt(0).toUpperCase()}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-white text-sm font-medium">
            {comment.author?.name || 'Unknown'}
          </span>

          <span className="text-stone-500 text-xs">
            {formatRelative(comment.createdAt)}
          </span>

          {isOwner && !isEditing && (
            <div className="ml-auto flex gap-2 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => {
                  setIsEditing(true)
                  setEditContent(comment.content)
                }}
                className="text-xs  cursor-pointer text-stone-500 hover:text-orange-400 transition"
              >
                Edit
              </button>

              <button
                onClick={() => deleteComment({ commentId: comment.id, taskId })}
                disabled={deleting}
                className="text-xs  cursor-pointer text-stone-500 hover:text-red-400 transition"
              >
                {deleting ? '…' : 'Delete'}
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={2}
              className="
                w-full bg-stone-900 border border-stone-700 
                text-white text-sm rounded-lg px-3 py-2
                focus:outline-none focus:ring-2 focus:ring-orange-500
              "
            />

            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleUpdate}
                disabled={updating}
                className="bg-orange-500  cursor-pointer hover:bg-orange-400 text-white text-xs"
              >
                Save
              </Button>

              <Button
                size="sm"
                onClick={() => setIsEditing(false)}
                className="cursor-pointer
                  bg-stone-800 border border-stone-600 
                  text-stone-300 text-xs
                  hover:bg-stone-700 hover:text-white
                "
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-stone-300 text-sm leading-relaxed">
            {comment.content}
          </p>
        )}
      </div>
    </div>
  )
}

export default CommentItem