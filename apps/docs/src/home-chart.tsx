import { Bar, BarChart, ChartContainer, ChartTooltip, ChartTooltipContent, XAxis } from "@kaiwen-ui/web/chart"
import { useLocale, useText } from "@kaiwen-ui/core"

const hours = [3.5, 5, 4.2, 6.4, 5.8, 2, 1.2]
export default function WeekChart() {
  const x = useText()
  const { locale } = useLocale()
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" })
  return (
    <ChartContainer
      config={{ hours: { label: x(["Hours", "Saat"]), color: "var(--primary)" } }}
      className="aspect-auto h-40 w-full"
    >
      <BarChart
        accessibilityLayer
        data={hours.map((h, i) => ({ day: day.format(Date.UTC(2026, 2, 9 + i)), hours: h }))}
      >
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} interval={0} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Bar dataKey="hours" fill="var(--color-hours)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
