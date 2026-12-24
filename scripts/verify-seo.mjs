import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const xml = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]))
const paths = new Set(urls.map((url) => url.pathname))
const linked = new Set()
assert(paths.has('/home/') && paths.size === urls.length, 'Sitemap vacío o duplicado')
for (const url of urls) {
  assert.equal(url.origin, 'https://comunidadescort.cl')
  assert.match(
    url.pathname,
    /^\/(?:home(?:\/habitaciones\/[a-f0-9-]{36})?|habitaciones-escort\/[a-z0-9-]+|guia-publicaciones-[a-z0-9-]+|guia\/arriendo-de-habitaciones-en-chile)\/$/,
  )
  const html = readFileSync(join(dist, url.pathname, 'index.html'), 'utf8')
  assert.equal(html.match(/<h1>/g)?.length, 1, url.href)
  assert.equal(html.match(/rel="canonical"/g)?.length, 1, url.href)
  assert(html.includes('rel="canonical" href="' + url.href + '"'), url.href)
  assert(html.includes('name="robots" content="index,follow"'), url.href)
  const main = html.split('<main>')[1].split('</main>')[0]
  assert.doesNotMatch(main, /\/object\/sign\/|[?&]token=|href="(?:tel:|mailto:|https:\/\/wa\.me)/i)
  for (const match of main.matchAll(/href="(\/[^"#]*)/g)) {
    assert(paths.has(match[1]), 'Enlace sin destino: ' + match[1])
    linked.add(match[1])
  }
  for (const match of html.matchAll(/id="seo-jsonld">([\s\S]*?)<\/script>/g)) JSON.parse(match[1])
}
assert.deepEqual(linked, paths, 'Existen páginas sin enlaces internos')
console.log('SEO verificado: ' + paths.size + ' URL públicas.')
