const TypingIndicator = ({ count }: { count: number }) => {
  if (count === 0) return null

  return (
    <div className="flex items-center gap-2 px-1 py-1 mb-2">
      <div className="flex gap-1 items-end">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce [animation-delay:0ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce [animation-delay:150ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce [animation-delay:300ms]" />
      </div>
      <span className="text-stone-500 text-xs italic">
        {count === 1 ? 'Someone is typing…' : `${count} people are typing…`}
      </span>
    </div>
  )
}

export default TypingIndicator