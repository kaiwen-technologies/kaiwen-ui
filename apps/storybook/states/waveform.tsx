import { Waveform } from "@kaiwen-ui/web/audio"
import type { StoryObj } from "@storybook/react-vite"
import { show } from "./_shared.tsx"

const data = (n: number) => Array.from({ length: n }, (_, i) => (Math.sin(i / 4) + 1) / 2)
export const Playground: StoryObj<typeof Waveform> = {
  args: { barWidth: 3, barGap: 1, barRadius: 2, height: 64, fadeEdges: true },
  render: (args) => <Waveform data={data(120)} {...args} />,
}
export const EdgeCases = show(
  [
    ["No data", <Waveform data={[]} height={48} />],
    ["One level", <Waveform data={[0.8]} height={48} />],
    ["5,000 levels", <Waveform data={data(5000)} height={48} />],
  ],
  true,
)
