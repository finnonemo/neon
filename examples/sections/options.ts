// The six sections, their options and the values each takes, its default first.
// skills/neon-create/references/sections.md states the same table, and
// evals/skills/sections.test.mjs keeps the two equal.
export const SECTIONS = {
  "value-header": { actions: ["one", "two", "two-cart", "none"], change: ["show", "hide"] },
  "status-banner": { multiple: ["group", "stack"] },
  "performance-chart": { type: ["line", "stacked", "forecast"], period: ["1Y", "1D", "1W", "1M", "3M", "6M", "YTD", "3Y", "MAX"], target: ["hide", "show"] },
  "allocation-summary": { type: ["bar", "donut", "compare"] },
  "holdings-list": { filter: ["none", "asset", "tax"], tag: ["none", "tax"] },
  "grouped-asset-list": { open: ["first", "none"], select: ["navigate", "inspector"] },
} as const

type Sections = typeof SECTIONS
export type SectionId = keyof Sections
/** The value an option of a section can take, as in `Option<"value-header", "actions">`. */
export type Option<S extends SectionId, O extends keyof Sections[S]> = Sections[S][O] extends readonly (infer V)[] ? V : never

export type PlacedSection = { section: SectionId; options: Record<string, string> }

/** An option that only one value of another option gives a meaning to. */
const ONLY_WITH: Record<string, [string, string]> = { period: ["type", "line"], target: ["type", "forecast"] }

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k)
const list = (values: readonly string[]) => values.map((v) => `"${v}"`).join(", ")
function onlyKeys(o: Record<string, unknown>, keys: string[], where: string) {
  for (const k of Object.keys(o)) if (!keys.includes(k)) throw new Error(`${where}: unknown key "${k}". Valid keys: ${list(keys)}.`)
}

/** One set of an app's neon.sections.json with every default filled in. A name or value that
 *  is not known stops with the valid ones; nothing is guessed. */
export function readSet(file: unknown, name: string): PlacedSection[] {
  if (!isObject(file)) throw new Error('neon.sections.json: expected an object with "version" and "sets".')
  onlyKeys(file, ["version", "sets"], "neon.sections.json")
  if (file.version !== 1) throw new Error(`neon.sections.json: unknown version ${JSON.stringify(file.version)}. Valid versions: 1.`)
  if (!isObject(file.sets)) throw new Error('neon.sections.json: "sets" must be an object of named sets.')
  if (!own(file.sets, name)) throw new Error(`Unknown set "${name}". Valid sets: ${list(Object.keys(file.sets))}.`)
  const set = file.sets[name]
  if (!Array.isArray(set) || !set.length) throw new Error(`Set "${name}" must be a list of at least one section.`)
  return set.map((entry, i) => {
    const where = `Set "${name}", item ${i + 1}`
    if (!isObject(entry)) throw new Error(`${where}: expected an object with "section" and "options".`)
    onlyKeys(entry, ["section", "options"], where)
    const id = String(entry.section)
    if (!own(SECTIONS, id)) throw new Error(`${where}: unknown section "${id}". Valid sections: ${list(Object.keys(SECTIONS))}.`)
    const allowed: Record<string, readonly string[]> = SECTIONS[id as SectionId]
    const given = entry.options ?? {}
    if (!isObject(given)) throw new Error(`${where}: "options" must be an object.`)
    onlyKeys(given, Object.keys(allowed), `${where} (${id})`)
    const options: Record<string, string> = {}
    for (const [key, values] of Object.entries(allowed)) {
      const value = given[key] ?? values[0]
      if (!values.includes(value as string)) throw new Error(`${where} (${id}): unknown ${key} ${JSON.stringify(value)}. Valid values: ${list(values)}.`)
      options[key] = value as string
    }
    for (const key of Object.keys(options)) {
      const [other, needed] = ONLY_WITH[key] ?? []
      if (!other || options[other] === needed) continue
      if (own(given, key)) throw new Error(`${where} (${id}): "${key}" works only with ${other} "${needed}", not "${options[other]}".`)
      delete options[key]
    }
    return { section: id as SectionId, options }
  })
}
