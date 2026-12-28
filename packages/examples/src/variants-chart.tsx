import {
  Area,
  AreaChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Line,
  LineChart,
  XAxis,
} from "@kaiwen-ui/web/chart"

// Apart from variants.tsx, so other pages do not load the chart library.

const week = [
  { day: "Mon", web: 120, mobile: 42 },
  { day: "Tue", web: 141, mobile: 60 },
  { day: "Wed", web: 132, mobile: 52 },
  { day: "Thu", web: 178, mobile: 68 },
  { day: "Fri", web: 160, mobile: 68 },
  { day: "Sat", web: 81, mobile: 40 },
  { day: "Sun", web: 92, mobile: 50 },
]

/** Lines | Çizgiler */
export const Chart_Line = () => (
  <ChartContainer
    config={{
      web: { label: "Web", color: "var(--chart-1)" },
      mobile: { label: "Mobile", color: "var(--chart-2)" },
    }}
    className="aspect-auto h-52 w-full"
  >
    <LineChart accessibilityLayer data={week} margin={{ left: 20, right: 20 }}>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Line dataKey="web" stroke="var(--color-web)" strokeWidth={2} dot={false} />
      <Line dataKey="mobile" stroke="var(--color-mobile)" strokeWidth={2} dot={false} />
    </LineChart>
  </ChartContainer>
)
/** Stacked areas | Yığılmış alanlar */
export const Chart_Area = () => (
  <ChartContainer
    config={{
      web: { label: "Web", color: "var(--chart-1)" },
      mobile: { label: "Mobile", color: "var(--chart-2)" },
    }}
    className="aspect-auto h-52 w-full"
  >
    <AreaChart accessibilityLayer data={week} margin={{ left: 20, right: 20 }}>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Area
        dataKey="mobile"
        stackId="a"
        stroke="var(--color-mobile)"
        fill="var(--color-mobile)"
        fillOpacity={0.3}
      />
      <Area dataKey="web" stackId="a" stroke="var(--color-web)" fill="var(--color-web)" fillOpacity={0.3} />
    </AreaChart>
  </ChartContainer>
)
