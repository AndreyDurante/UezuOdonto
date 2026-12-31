export function Input({
  id,
  label,
  required = false,
  error,
  className = '',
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
          {required && <span className="text-accent ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        className={`h-[44px] w-full rounded-md bg-surface border px-[14px] text-[14px] leading-[18px] text-ink placeholder:text-ink-subtle transition-colors focus:outline-none focus:border-accent focus:bg-surface-elevated ${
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
