import { CheckIcon } from '../icons/Icons'

export function Checkbox({ id, checked, onChange, label, error }) {
  return (
    <div className="flex flex-col gap-[4px]">
      <label
        htmlFor={id}
        className="flex items-start gap-[10px] cursor-pointer select-none"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          className={`mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
            checked
              ? 'bg-accent border-accent text-white'
              : error
                ? 'bg-surface border-red-400 text-transparent'
                : 'bg-surface border-border-blue text-transparent'
          }`}
        >
          <CheckIcon size={11} strokeWidth={1.8} />
        </span>
        <span className="text-[12px] leading-[18px] text-ink-muted flex-1">
          {label}
        </span>
      </label>
      {error && (
        <span className="text-[12px] leading-[16px] text-red-600 pl-[28px]">
          {error}
        </span>
      )}
    </div>
  )
}
