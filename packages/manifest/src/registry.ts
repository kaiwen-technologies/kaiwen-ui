/** Where the generated registry is hosted. Consumers map it to the `@kaiwen-ui` namespace in components.json. */
export const registryUrl = "https://ui.kaiwen.com.tr/r/{name}.json"
/** `native/template/home` → `rn-page-home` */
export const registryName = (id: string) =>
  id.replace(/^native\//, "rn-").replace(/(^|-)template\//, "$1page-")
export const registryCommand = (id: string) => `npx shadcn@latest add @kaiwen-ui/${registryName(id)}`
