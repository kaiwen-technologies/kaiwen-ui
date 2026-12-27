import type { StoryObj } from "@storybook/react-vite"
import type { ReactNode } from "react"

/** Text long enough to wrap, and one word that cannot. */
export const long =
  "Quarterly planning notes with every decision, owner and open question from the last three meetings"
export const unbroken = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft"

export function Show({
  items,
  column,
}: {
  items: readonly (readonly [label: string, node: ReactNode])[]
  column?: boolean
}) {
  return (
    <dl className={column ? "grid max-w-lg gap-4" : "flex flex-wrap items-end gap-x-6 gap-y-4"}>
      {items.map(([label, node]) => (
        <div key={label} className="flex min-w-0 flex-col items-start gap-1.5">
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className={column ? "w-full" : ""}>{node}</dd>
        </div>
      ))}
    </dl>
  )
}
export const show = (items: readonly (readonly [string, ReactNode])[], column?: boolean): StoryObj => ({
  render: () => <Show items={items} column={column} />,
})
/** One entry per value of a prop. */
export const each = <T extends string>(
  values: readonly T[],
  node: (value: T) => ReactNode,
  column?: boolean,
) =>
  show(
    values.map((v) => [v, node(v)] as const),
    column,
  )
