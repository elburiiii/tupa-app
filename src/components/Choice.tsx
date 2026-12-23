import type { CSSProperties } from 'react'

interface ChoiceProps<T extends string> {
  legend: string
  name: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** A few options on one line (radio buttons). The marker slides to the chosen one. */
export function Choice<T extends string>({ legend, name, options, value, onChange }: ChoiceProps<T>) {
  const index = options.findIndex((option) => option.value === value)
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-700">{legend}</legend>
      <div
        className="relative mt-1.5 grid auto-cols-fr grid-flow-col rounded-lg bg-ink-900/7 p-1 dark:bg-ink-900/10"
        style={{ '--n': options.length } as CSSProperties}
      >
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/var(--n))] rounded-md bg-surface shadow-raised transition-transform duration-250 ease-out-soft dark:bg-tint-ring"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className="relative grid min-h-10 cursor-pointer place-items-center whitespace-nowrap rounded-md px-1 text-sm font-medium text-ink-700 transition-colors hover:text-ink-950 has-checked:text-ink-950 has-focus-visible:outline-2 has-focus-visible:outline-accent sm:min-h-8"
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
