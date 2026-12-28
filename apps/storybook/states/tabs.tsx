import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { each, long } from "./_shared.tsx"

const Demo = ({
  variant,
  names = ["Preview", "Code", "Tests"],
  ...props
}: { variant?: "default" | "line"; names?: string[] } & React.ComponentProps<typeof Tabs>) => (
  <Tabs defaultValue={names[0]} {...props}>
    <TabsList variant={variant}>
      {names.map((n, i) => (
        <TabsTrigger key={n} value={n} disabled={i === 3}>
          {n}
        </TabsTrigger>
      ))}
    </TabsList>
    {names.map((n) => (
      <TabsContent key={n} value={n}>
        {n} panel
      </TabsContent>
    ))}
  </Tabs>
)
export const Variants = each(["default", "line"], (variant) => <Demo variant={variant} />)
export const Vertical: StoryObj = { render: () => <Demo orientation="vertical" /> }
export const Disabled: StoryObj = { render: () => <Demo names={["Preview", "Code", "Tests", "History"]} /> }
export const LongText: StoryObj = {
  render: () => (
    <div className="max-w-80 overflow-x-auto">
      <Demo names={["Preview", long]} />
    </div>
  ),
}
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}")
    await expect(within(canvasElement).getByRole("tab", { name: "Code" })).toHaveAttribute(
      "aria-selected",
      "true",
    )
  },
}
