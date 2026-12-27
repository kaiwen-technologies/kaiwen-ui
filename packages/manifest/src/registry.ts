/** Where the generated registry is hosted. Consumers map it to the `@kaiwen` namespace in components.json. */
export const registryUrl = "https://kaiwen-technologies.github.io/kaiwen-ui/r/{name}.json"
/** `native/template/home` → `rn-page-home` */
export const registryName = (id: string) =>
  id.replace(/^native\//, "rn-").replace(/(^|-)template\//, "$1page-")
export const registryCommand = (id: string) => `npx shadcn@latest add @kaiwen/${registryName(id)}`
