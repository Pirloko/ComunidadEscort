import { runnerImport } from 'vite'
import { fileURLToPath } from 'node:url'

// Read the same content and metadata as React, including on Node 20.
async function source(file) {
  const entry = fileURLToPath(new URL('../src/' + file, import.meta.url))
  return (await runnerImport(entry, { configFile: false })).module
}
const seo = await source('lib/seo-habitaciones.ts')
const { rentalGuide } = await source('lib/rental-guide.ts')
const { ANUNCIOS_GUIDES } = await source('features/home/data/anuncios-guides.ts')
export const ORIGIN = 'https://comunidadescort.cl'
export const OG_IMAGE = ORIGIN + '/logo-icon.png'

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
const link = (path, name) => `<a href="${esc(path.startsWith('/') ? seo.canonicalPath(path) : path)}">${esc(name)}</a>`
const list = (items) => '<ul>' + items.map((item) => '<li>' + item + '</li>').join('') + '</ul>'
const heading = (text) => '<h1>' + esc(text) + '</h1>'
const home = link('/home', 'Habitaciones en Chile')
const compare = link(rentalGuide.path, rentalGuide.title)
const cityLink = (city) => link(seo.habitacionesEscortCityPath(city.slug), city.name)

export function buildSeoPages(cities) {
  const guides = ANUNCIOS_GUIDES.filter((g) => g.ready)
  const pages = [
    {
      ...seo.HOME_SEO,
      jsonLd: seo.buildHomeJsonLd(cities.map((c) => c.name)),
      bodyHtml: `<main><h1>Habitaciones para escort y piezas escort en Chile</h1>
    <p>${esc(seo.HOME_SEO.description)}</p><h2>Explora las ciudades</h2>
    ${list(cities.map((c) => cityLink(c) + ' (' + c.rooms.length + ')'))}
    <h2>Guía de publicaciones</h2>${list(guides.map((g) => link('/' + g.path, g.name)))}
    <h2>Consejos para un arriendo seguro</h2>${compare}</main>`,
    },
    {
      ...rentalGuide,
      bodyHtml: `<main>${home}${heading(rentalGuide.title)}
      ${rentalGuide.sections.map(([title, body]) => `<h2>${esc(title)}</h2><p>${esc(body)}</p>`).join('')}
      ${link('/home#habitaciones', 'Buscar habitaciones por ciudad')}</main>`,
    },
  ]
  for (const city of cities) {
    const rooms = city.rooms.map((room) => seo.roomSeo(room, city))
    pages.push({
      path: seo.habitacionesEscortCityPath(city.slug),
      title: seo.citySeoTitle(city.name),
      description: seo.citySeoDescription(city.name),
      jsonLd: seo.buildCityJsonLd(city.name, city.slug, rooms.length),
      bodyHtml: `<main>${home}${heading(seo.citySeoH1(city.name))}
      <p>${esc(seo.citySeoIntro(city.name, rooms.length))}</p>
      ${list(rooms.map((r, j) => link(r.path, city.rooms[j].name)))}
      ${compare}<h2>Otras ciudades</h2>${list(
        cities
          .filter((c) => c.slug !== city.slug)
          .slice(0, 8)
          .map(cityLink),
      )}</main>`,
    })
    rooms.forEach((r, j) =>
      pages.push({
        ...r,
        bodyHtml: `<main><nav>${home} / ${cityLink(city)}</nav>
        ${heading(city.rooms[j].name)}<p>${esc(r.description)}</p>${compare}</main>`,
      }),
    )
  }
  for (const g of guides) {
    const path = '/' + g.path
    pages.push({
      path,
      title: g.title + ' | Comunidadescort',
      description: g.description,
      jsonLd: seo.buildFaqPageJsonLd(ORIGIN + path, g.faqs),
      bodyHtml: `<main>${home}${heading(g.title)}<p>${esc(g.intro)}</p>
      <h2>Preguntas frecuentes</h2>${g.faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}
      ${g.comparison ? `<section><h2>${esc(g.comparison.title)}</h2><p>${esc(g.comparison.text)}</p>
      <p>${link(g.comparison.url, g.comparison.label)} en Publicaciones Escort Chile, nuestra agencia asociada.</p></section>` : ''}
      ${link(g.siteUrl, 'Sitio oficial de ' + g.name)}
      ${list(guides.filter((x) => x !== g).map((x) => link('/' + x.path, x.name)))}</main>`,
    })
  }
  return pages.map(page => ({ ...page, path: seo.canonicalPath(page.path) }))
}

export function sitemap(pages) {
  const urls = pages.map((p) => p.path)
  if (new Set(urls).size !== urls.length) throw Error('URL canónica duplicada')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => '  <url><loc>' + esc(ORIGIN + url) + '</loc></url>').join('\n')}
</urlset>\n`
}
