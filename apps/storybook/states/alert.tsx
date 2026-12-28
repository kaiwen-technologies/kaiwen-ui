import { Alert, AlertDescription, AlertTitle } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { CircleAlertIcon, InfoIcon } from "lucide-react"
import { long, show, unbroken } from "./_shared.tsx"

export const Variants = show(
  [
    [
      "default",
      <Alert>
        <InfoIcon />
        <AlertTitle>Update ready</AlertTitle>
        <AlertDescription>Restart to finish.</AlertDescription>
      </Alert>,
    ],
    [
      "destructive",
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Sync failed</AlertTitle>
        <AlertDescription>The server refused the connection.</AlertDescription>
      </Alert>,
    ],
  ],
  true,
)
export const LongText: StoryObj = {
  render: () => (
    <Alert className="max-w-72">
      <InfoIcon />
      <AlertTitle>{long}</AlertTitle>
      <AlertDescription className="break-words">{unbroken}</AlertDescription>
    </Alert>
  ),
}
