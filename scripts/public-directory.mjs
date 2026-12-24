import { loadEnv } from 'vite'

// Only anonymous public fields. Never copy descriptions, contacts or signed media to dist.
export async function publicDirectory() {
  const env = loadEnv('production', process.cwd(), 'VITE_')
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    if (process.env.NETLIFY) throw Error('Falta la configuración pública del directorio')
    console.warn('Compilación sin Supabase: solo portada y guías.')
    return []
  }
  if (
    !key.startsWith('sb_publishable_') &&
    JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url').toString()).role !== 'anon'
  ) {
    throw Error('El prerender requiere una clave pública')
  }
  async function read(path, params = {}) {
    const endpoint = new URL('/rest/v1/' + path, url)
    endpoint.search = new URLSearchParams(params)
    const headers = { apikey: key }
    if (!key.startsWith('sb_publishable_')) headers.Authorization = 'Bearer ' + key
    const res = await fetch(endpoint, { headers, signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw Error('No se pudo leer el directorio público: ' + res.status)
    return res.json()
  }
  const cities = await read('rpc/get_public_habitacion_cities')
  const groups = new Map()
  for (const c of cities) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug)) throw Error('Slug de ciudad no válido')
    groups.set(c.id, { ...c, rooms: [] })
  }
  const seen = new Set()
  for (let offset = 0; ;) {
    const rows = await read('resources', {
      select: 'id,city_id,name,tiene_wifi,tiene_bano_privado,pide_reserva,acepta_parejas',
      category: 'eq.habitaciones_escort',
      is_active: 'eq.true',
      is_public: 'eq.true',
      status: 'eq.aprobada',
      order: 'is_listing_priority.desc,created_at.desc,id.asc',
      limit: 500,
      offset,
    })
    if (!rows.length) break
    for (const row of rows) {
      if (!/^[a-f0-9-]{36}$/i.test(row.id) || seen.has(row.id))
        throw Error('ID inválido o duplicado')
      seen.add(row.id)
      groups.get(row.city_id)?.rooms.push(row)
    }
    offset += rows.length
  }
  return [...groups.values()].filter((c) => c.rooms.length)
}
