import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { beforeAll, expect, it } from "vitest"
import { createServer } from "./server.ts"

const client = new Client({ name: "test", version: "1" })
beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair()
  await Promise.all([createServer().connect(a), client.connect(b)])
})
const call = async (name: string, args = {}) => {
  const r = await client.callTool({ name, arguments: args })
  return { ...r, text: (r.content as { text: string }[])[0]!.text }
}

it("offers only read-only tools", async () => {
  const { tools } = await client.listTools()
  expect(tools.length).toBe(8)
  for (const t of tools)
    expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false, openWorldHint: false })
})
it("finds and describes items", async () => {
  expect(JSON.parse((await call("search", { query: "audio recorder" })).text)[0].id).toBe("audio-recorder")
  expect(JSON.parse((await call("get_item", { id: "button" })).text)).toMatchObject({
    id: "button",
    install: { source: "npx shadcn@latest add @kaiwen-ui/button" },
  })
  expect(await call("get_item", { id: "nothing-like-this" })).toMatchObject({ isError: true })
  expect(JSON.parse((await call("list", { kind: "template", platform: "web" })).text).total).toBe(178)
})
it("reads guides, tokens and themes", async () => {
  expect((await call("get_guide", { id: "design-rules" })).text).toContain("# Design rules")
  expect(JSON.parse((await call("get_tokens")).text).radii.md).toBe(5)
  expect(JSON.parse((await call("validate_theme", { theme: { schemaVersion: 1 } })).text).valid).toBe(false)
  expect(JSON.parse((await call("validate_theme", { format: "css" })).text).output).toContain(":root")
  const { resources } = await client.listResources()
  expect((await client.readResource({ uri: resources[0]!.uri })).contents[0]!.mimeType).toBe("text/markdown")
  expect((await client.readResource({ uri: "kaiwen://items/native/button" })).contents).toHaveLength(1)
})
