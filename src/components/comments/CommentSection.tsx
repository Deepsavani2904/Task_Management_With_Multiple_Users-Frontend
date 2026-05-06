import {
  useGetCommentsQuery,
  useAddCommentMutation,
} from '@/redux/api/commentApi'
import { useAppSelector } from '@/hooks/useRedux'
import { useTypingSocket } from '@/hooks/useTypingSocket'

import LiveBadge from '../../utils/LiveBadge'
import CommentItem from './CommentItem'
import TypingIndicator from './TypingIndicator'
import { Button } from '@/components/ui/button'

import { useFormik } from 'formik'
import * as Yup from 'yup'

const CommentsSection = ({ taskId }: { taskId: number }) => {
  const currentUser = useAppSelector((s) => s.auth.user)

  const { typingUsers, emitTypingStart, emitTypingStop } =
    useTypingSocket(taskId, currentUser?.id ?? 0)

  const { data, isLoading } = useGetCommentsQuery(taskId)
  const [addComment, { isLoading: adding }] = useAddCommentMutation()

  const comments = data?.data || []

  const formik = useFormik({
    initialValues: {
      content: '',
    },
    validationSchema: Yup.object({
      content: Yup.string().trim().required(),
    }),
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      emitTypingStop()

      try {
        await addComment({
          taskId,
          content: values.content.trim(),
        })
        resetForm()
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <div>
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        Comments ({comments.length})
        <LiveBadge />
      </h3>

      {/* Form */}
      <form onSubmit={formik.handleSubmit} className="mb-6">
        <textarea
          name="content"
          value={formik.values.content}
          onChange={(e) => {
            formik.handleChange(e)
            e.target.value.trim()
              ? emitTypingStart()
              : emitTypingStop()
          }}
          onBlur={(e) => {
            formik.handleBlur(e)
            emitTypingStop()
          }}
          placeholder="Write a comment..."
          className="
            w-full bg-stone-900 border border-stone-700 
            text-white placeholder:text-stone-500 
            p-3 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent
            transition-all resize-none
          "
          rows={2}
        />

        {formik.values.content.trim() && (
          <div className="flex gap-2 mt-3">
            <Button
              type="submit"
              size="sm"
              disabled={adding || !formik.values.content.trim()}
              className="
               cursor-pointer
                h-8 px-3 text-xs font-medium
                bg-orange-500 hover:bg-orange-400
                text-white rounded-md
                transition-all duration-200
                shadow-sm hover:shadow-md
                disabled:opacity-50
              "
            >
              {adding ? 'Posting…' : 'Post'}
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => {
                formik.resetForm()
                emitTypingStop()
              }}
              className="
               cursor-pointer
                h-8 px-3 text-xs font-medium
                bg-stone-800 border border-stone-600
                text-stone-300
                rounded-md
                transition-all duration-200
                hover:bg-stone-700 hover:text-white
              "
            >
              Cancel
            </Button>
          </div>
        )}
      </form>

      <TypingIndicator count={typingUsers.length} />

      {isLoading ? (
        <p className="text-stone-500 text-sm">Loading...</p>
      ) : (
        <div className="space-y-5">
          {comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              taskId={taskId}
              currentUserId={currentUser?.id ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default CommentsSection