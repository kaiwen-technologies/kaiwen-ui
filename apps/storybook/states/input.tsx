import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Input> = {
  args: {
    placeholder: "Untitled",
    disabled: false,
    readOnly: false,
    "aria-label": "Name",
    "aria-invalid": false,
  },
  render: (args) => <Input {...args} className="max-w-xs" />,
}
export const Types = show(
  (["text", "email", "number", "date", "search", "file"] as const).map(
    (type) => [type, <Input type={type} aria-label={type} />] as const,
  ),
  true,
)
export const Disabled = show(
  [
    ["Disabled", <Input aria-label="Name" disabled defaultValue="Locked by an admin" />],
    ["Read only", <Input aria-label="Path" readOnly defaultValue="/projects/kaiwen" />],
  ],
  true,
)
export const Error: StoryObj = {
  render: () => (
    <Field className="max-w-xs" data-invalid>
      <FieldLabel htmlFor="s-name">Name</FieldLabel>
      <Input id="s-name" aria-invalid aria-describedby="s-error" defaultValue="a/b" />
      <FieldError id="s-error">Names cannot contain a slash.</FieldError>
    </Field>
  ),
}
export const LongText: StoryObj = {
  render: () => (
    <Field className="max-w-48">
      <FieldLabel htmlFor="s-long">{long}</FieldLabel>
      <Input id="s-long" defaultValue={long} />
      <FieldDescription>{long}</FieldDescription>
    </Field>
  ),
}
