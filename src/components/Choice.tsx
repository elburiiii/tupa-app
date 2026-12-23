import { cn } from '../lib/cn'

interface ChoiceProps<T extends string> {
  legend: string
  name: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** A short list of options shown side by side (radio buttons). */
export function Choice<T extends string>({ legend, name, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-700">{legend}</legend>
      <div className="mt-1 grid gap-2 sm:auto-cols-fr sm:grid-flow-col">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium has-focus-visible:ring-2 has-focus-visible:ring-accent',
              option.value === value
                ? 'border-accent bg-tint text-primary'
                : 'border-line-strong bg-surface text-ink-700 hover:bg-canvas',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
