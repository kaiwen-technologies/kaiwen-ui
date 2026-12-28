import { DataTable } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import type { ColumnDef } from "@tanstack/react-table"
import { long } from "./_shared.tsx"

interface Row {
  id: string
  name: string
  size: number
}
const columns: ColumnDef<Row>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "size", header: "Size" },
]
const rows = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${i}`, name: `File ${i + 1}`, size: (i * 37) % 900 }))
export const Empty: StoryObj = {
  render: () => <DataTable label="Files" columns={columns} data={[]} empty="No files yet." />,
}
export const Selectable: StoryObj = {
  render: () => (
    <DataTable label="Files" columns={columns} data={rows(6)} getRowId={(r) => r.id} selectable searchable />
  ),
}
export const TenThousandRows: StoryObj = {
  render: () => (
    <DataTable
      label="Files"
      columns={columns}
      data={rows(10_000)}
      getRowId={(r) => r.id}
      virtualHeight={360}
    />
  ),
}
export const LongText: StoryObj = {
  render: () => (
    <div className="max-w-96">
      <DataTable label="Files" columns={columns} data={[{ id: "1", name: long, size: 4 }, ...rows(2)]} />
    </div>
  ),
}
