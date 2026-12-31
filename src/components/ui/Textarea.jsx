export function Textarea({
  id,
  label,
  error,
  className = '',
  rows = 3,
  ...props
}) {
  return (
    <div className="flex flex-col gap-[6px] min-w-0 flex-1">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] font-medium leading-[16px] text-ink"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-md bg-surface border px-[14px] py-[12px] text-[13px] leading-[18px] text-ink placeholder:text-ink-subtle resize-none transition-colors focus:outline-none focus:border-accent focus:bg-surface-elevated ${
          error ? 'border-red-400' : 'border-border'
        } ${className}`}
        {...props}
      />
      {error && (
        <span className="text-[12px] leading-[16px] text-red-600">{error}</span>
      )}
    </div>
  )
}
