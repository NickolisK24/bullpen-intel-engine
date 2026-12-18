import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { collect } from './collect-search-inventory.mjs'
import { compactRegistry, sitemapXml } from './build-search-pages.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const inventory = process.argv[2] ? JSON.parse(await readFile(process.argv[2],'utf8')) :
  await collect(process.env.VITE_API_BASE_URL || 'https://baseballos-api.onrender.com')
const registry = await compactRegistry(root,inventory)
await mkdir(resolve(root,'research'),{recursive:true})
async function replaceFile(path, contents) {
  const temporary = path + '.' + process.pid + '.tmp'
  await writeFile(temporary,contents)
  await rename(temporary,path)
}
await replaceFile(resolve(root,'research/search-inventory.json'),JSON.stringify(inventory) + '\n')
await replaceFile(resolve(root,'src/generated/search-identities.json'),JSON.stringify(registry) + '\n')
await replaceFile(resolve(root,'public/sitemap.xml'),sitemapXml(registry))
