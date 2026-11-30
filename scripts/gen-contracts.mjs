#!/usr/bin/env node
/**
 * Generates the front contracts from the files exported by the backend (ARCHITECTURE §6.7):
 *   - src/lib/api/schema.d.ts   : OpenAPI types (openapi-typescript, ADR-07)
 *   - src/lib/edit/registry.gen.ts : PageKey, EditKey, IconName, PAGE_TAGS, field metadata, REGISTRY_HASH
 *
 * Input: CONTRACTS_DIR (default ../backend-weconnect/build/contracts), filled by
 * `php artisan contracts:export` in the backend. Both outputs are committed; never edit them by hand.
 *
 * Usage: npm run gen:contracts            (writes the files)
 *        npm run gen:contracts -- --check (fails if the committed files are out of date)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contractsDir = resolve(root, process.env.CONTRACTS_DIR ?? "../backend-weconnect/build/contracts");
const check = process.argv.includes("--check");

const HEADER = [
  "// Fichier généré, ne pas modifier.",
  "// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).",
  "// Régénérer : npm run gen:contracts",
].join("\n");

const OUTPUTS = {
  schema: resolve(root, "src/lib/api/schema.d.ts"),
  registry: resolve(root, "src/lib/edit/registry.gen.ts"),
};

function readJson(name) {
  const file = resolve(contractsDir, name);
  if (!existsSync(file)) {
    console.error(`gen:contracts : ${file} introuvable. Lancez « php artisan contracts:export » dans le backend, ou définissez CONTRACTS_DIR.`);
    process.exit(1);
  }
  return { file, data: JSON.parse(readFileSync(file, "utf8")) };
}

const literal = (value) => JSON.stringify(value);
/** A key with a `${number}` placeholder becomes a template literal type, any other key a string literal. */
const keyType = (key) => (key.includes("${number}") ? `\`${key}\`` : literal(key));
const union = (values) => (values.length === 0 ? "never" : values.map((value) => `\n  | ${value}`).join(""));

/** A list item is either a single field (has a `type`) or a map of sub-fields. */
function subFieldsOf(field) {
  if (field.type !== "list" || !field.item || typeof field.item.type === "string") return [];
  return Object.keys(field.item);
}

/**
 * Edit keys of one set of fields, following the key grammar of §8.1:
 * prefix.field, prefix.field.N for list items, prefix.field.N.sub for list item sub-fields.
 * Literal keys go to `keys`; keys with an index or an id use a template literal type.
 */
function fieldKeys(prefix, fields, keys, meta, metaPrefix) {
  for (const [name, field] of Object.entries(fields)) {
    keys.push(keyType(`${prefix}.${name}`));
    meta[`${metaPrefix}.${name}`] = fieldMeta(field);
    if (field.type === "list") {
      keys.push(keyType(`${prefix}.${name}.\${number}`));
      const subFields = subFieldsOf(field);
      if (subFields.length === 0 && field.item) {
        meta[`${metaPrefix}.${name}.#`] = fieldMeta(field.item);
      }
      for (const sub of subFields) {
        keys.push(keyType(`${prefix}.${name}.\${number}.${sub}`));
        meta[`${metaPrefix}.${name}.#.${sub}`] = fieldMeta(field.item[sub]);
      }
    }
  }
}

/** Metadata the site needs to apply a value during live preview (§8.4). */
function fieldMeta(field) {
  const meta = { type: field.type };
  if (field.of) meta.of = field.of;
  if (field.backdrop) meta.backdrop = true;
  if (field.max !== undefined) meta.max = field.max;
  return meta;
}

function registrySource(registry) {
  const pages = Object.keys(registry.pages ?? {}).sort();
  const collections = Object.keys(registry.collections ?? {}).sort();
  const settings = Object.keys(registry.settings ?? {}).sort();
  const keys = [];
  const meta = {};

  for (const page of pages) {
    keys.push(literal(`${page}.__order`));
    for (const section of registry.pages[page].sections ?? []) {
      const prefix = `${page}.${section.key}`;
      if (section.hideable) keys.push(literal(`${prefix}.__visible`));
      fieldKeys(prefix, section.fields ?? {}, keys, meta, prefix);
    }
  }

  for (const name of collections) {
    const collection = registry.collections[name];
    // C2: the order of a collection has its own form, distinct from the order of a page.
    if (collection.sortable) keys.push(literal(`collection:${name}.__order`));
    keys.push(`\`${name}#\${number}\``);
    if (collection.hideable) keys.push(`\`${name}#\${number}.__visible\``);
    fieldKeys(`${name}#\${number}`, collection.fields ?? {}, keys, meta, `${name}#`);
  }

  for (const group of settings) {
    for (const [name, field] of Object.entries(registry.settings[group].fields ?? {})) {
      keys.push(literal(`settings.${group}.${name}`));
      meta[`settings.${group}.${name}`] = fieldMeta(field);
    }
  }

  for (const kind of ["event", "achievement", "gallery", "free_page"]) {
    keys.push(`\`@${kind}#\${number}\``);
  }

  const pageTags = Object.fromEntries(pages.map((page) => [page, registry.pages[page].tags ?? []]));
  const pageSections = Object.fromEntries(
    pages.map((page) => [
      page,
      (registry.pages[page].sections ?? []).map((section) => ({
        key: section.key,
        component: section.component,
        position: section.position ?? null,
        hideable: Boolean(section.hideable),
      })),
    ]),
  );
  const sortedMeta = Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b)));
  const fieldTypes = [...new Set(Object.values(meta).map((entry) => entry.type))].sort();

  return `${HEADER}

export const REGISTRY_SCHEMA = ${literal(registry.schema)};

/** Fingerprint of the registry, sent by the site in the \`ready\` message of edit mode (§6.7, §8.4). */
export const REGISTRY_HASH = ${literal(registry.hash)};

export const ICON_NAMES = ${JSON.stringify(registry.icons ?? [], null, 2)} as const;

export type IconName = (typeof ICON_NAMES)[number];

export type PageKey =${union(pages.map(literal))};

export type CollectionName =${union(collections.map(literal))};

/** Every editable zone (§8.1). An unknown key is a compile error. */
export type EditKey =${union(keys)};

export type FieldType =${union(fieldTypes.map(literal))};

export type FieldMeta = {
  type: FieldType;
  /** For \`accents\`: the field whose words can be highlighted. */
  of?: string;
  /** For \`image\`: shown full screen, never a low resolution media. */
  backdrop?: boolean;
  max?: number;
};

/** Data cache tags of each page (§7.2), used by getPage(). */
export const PAGE_TAGS: Record<PageKey, readonly string[]> = ${JSON.stringify(pageTags, null, 2)};

/** Sections of each page in their default order, with the React component that renders them. */
export const PAGE_SECTIONS: Record<
  PageKey,
  readonly { key: string; component: string; position: "first" | "last" | null; hideable: boolean }[]
> = ${JSON.stringify(pageSections, null, 2)};

/** Field metadata by key pattern: list indexes become \`#\`, collection items \`name#\`. */
export const FIELD_META: Record<string, FieldMeta> = ${JSON.stringify(sortedMeta, null, 2)};

export const RESERVED_SLUGS = ${JSON.stringify(registry.reserved_slugs ?? [], null, 2)} as const;

export const INTERNAL_PATHS = ${JSON.stringify(registry.internal_paths ?? [], null, 2)} as const;

/** Metadata of an edit key: \`home.hero.buttons.1.label\` → \`home.hero.buttons.#.label\`. */
export function fieldMetaOf(key: EditKey): FieldMeta | undefined {
  const pattern = key.replace(/#\\d+/, "#").replace(/\\.\\d+(?=\\.|$)/g, ".#");
  return FIELD_META[pattern];
}
`;
}

async function schemaSource(openapiFile) {
  const ast = await openapiTS(pathToFileURL(openapiFile), { alphabetize: true });
  return `${HEADER}\n\n${astToString(ast)}`;
}

function write(file, contents) {
  if (check) {
    const current = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (current !== contents) {
      console.error(`gen:contracts : ${file} n’est pas à jour. Lancez « npm run gen:contracts ».`);
      process.exitCode = 1;
    }
    return;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
  console.log(`gen:contracts : ${file.replace(`${root}/`, "")} écrit.`);
}

const registry = readJson("edit-registry.json");
const openapi = readJson("openapi.json");

write(OUTPUTS.registry, registrySource(registry.data));
write(OUTPUTS.schema, await schemaSource(openapi.file));
