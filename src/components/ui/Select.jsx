import { ChevronDownIcon } from '../icons/Icons'

export function Select({
  id,
  label,
  options = [],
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
      <div className="relative">
        <select
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          className={`h-[44px] w-full appearance-none rounded-md bg-surface border pl-[14px] pr-[36px] text-[13px] font-medium leading-[16px] text-ink transition-colors focus:outline-none focus:border-accent focus:bg-surface-elevated cursor-pointer ${
            error ? 'border-red-400' : 'border-border'
          } ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 text-ink-subtle" />
      </div>
      {error && (
        <span className="text-[12px] leading-[16px] text-red-600">{error}</span>
      )}
    </div>
  )
}
