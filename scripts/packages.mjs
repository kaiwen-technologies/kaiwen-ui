// The packages a release contains, and what npm knows about them.
import { readdirSync, readFileSync } from "node:fs"

export const packages = readdirSync("packages")
  .map((dir) => ({
    path: `packages/${dir}/package.json`,
    ...JSON.parse(readFileSync(`packages/${dir}/package.json`, "utf8")),
  }))
  .filter((p) => !p.private)

/** Published versions, or an empty list for a package npm does not have. Any other answer is an error. */
export async function published(name) {
  const res = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`, {
    headers: { accept: "application/vnd.npm.install-v1+json", "cache-control": "no-cache" },
  })
  if (res.status === 404) return []
  if (!res.ok) throw new Error(`npm answered ${res.status} for ${name}`)
  return Object.keys((await res.json()).versions)
}
