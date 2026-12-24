import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BedDouble,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogIn,
  MapPin,
  Search,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { DestacadasCarousel } from '@/features/home/components/DestacadasCarousel'
import { HomePromoBannerCarousel } from '@/features/home/components/HomePromoBannerCarousel'
import { HomeFooter } from '@/features/home/components/HomeFooter'
import { AnunciosGuidesSection } from '@/features/home/components/AnunciosGuidesSection'
import { SafetyTipsSection } from '@/features/home/components/SafetyTipsSection'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { canAccessCommunity } from '@/lib/account-access'
import {
  HOME_SEO,
  buildHomeJsonLd,
  habitacionesEscortCityPath,
  setDocumentMeta,
} from '@/lib/seo-habitaciones'
import { resourceService } from '@/services/resource.service'
import '@/features/home/home-landing.css'
import '@/features/home/home-redesign.css'

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim()

export function HomePage() {
  const { session, profile } = useAuth()
  const [search, setSearch] = useState('')
  const [activeSection, setActiveSection] = useState(() =>
    typeof window === 'undefined' ? '#inicio' : window.location.hash || '#inicio',
  )
  useEffect(() => {
    // React mounts the directory after the browser has processed the initial fragment.
    const target = window.location.hash.slice(1)
    if (['inicio', 'habitaciones', 'destacadas', 'seguridad', 'guias'].includes(target)) {
      document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    const update = () => setActiveSection(window.location.hash || '#inicio')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const {
    data: citiesWithRooms = [],
    isLoading: loadingCities,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['public-habitacion-cities'],
    queryFn: () => resourceService.getPublicHabitacionCities(),
    staleTime: 1000 * 60 * 5,
  })
  useEffect(() => {
    setDocumentMeta({
      title: HOME_SEO.title,
      description: HOME_SEO.description,
      path: HOME_SEO.path,
      jsonLd: buildHomeJsonLd(citiesWithRooms.map((c) => c.name)),
    })
  }, [citiesWithRooms])
  const loggedIn = !!session
  const canEnter = profile ? canAccessCommunity(profile) : false
  const communityTo = loggedIn ? (canEnter ? '/feed' : '/cuenta-pendiente') : '/register'
  const accountTo = loggedIn ? (canEnter ? '/feed' : '/cuenta-pendiente') : '/login'
  const communityLabel = loggedIn
    ? canEnter
      ? 'Ir a la comunidad'
      : 'Seguir mi solicitud'
    : 'Solicitar acceso'
  const totalPublic = citiesWithRooms.reduce((sum, c) => sum + c.count, 0)
  const term = normalize(search)
  const filtered = useMemo(
    () => citiesWithRooms.filter((c) => normalize(c.name).includes(term)),
    [citiesWithRooms, term],
  )
  return (
    <div id="inicio" className="home-landing ce-public relative min-h-dvh overflow-x-hidden">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3"
        href="#habitaciones"
      >
        Saltar al directorio
      </a>
      <header className="ce-header">
        <div className="ce-header-inner">
          <BrandLogo
            size="lg"
            to="/home"
            tone="dark"
            priority
            className="h-11 max-w-[min(100%,220px)] sm:h-14 sm:max-w-[min(100%,280px)]"
          />
          <nav className="ce-desktop-nav" aria-label="Navegación principal">
            <a href="#habitaciones">Habitaciones</a>
            <a href="#seguridad">Seguridad</a>
            <Link to={communityTo}>Comunidad</Link>
          </nav>
          <div className="ce-header-actions">
            <a className="ce-icon-btn" href="#habitaciones" aria-label="Buscar por ciudad">
              <Search size={20} />
            </a>
            <Button
              asChild
              size="sm"
              variant="accent"
              className="ce-primary rounded-full gap-1.5 px-3.5"
            >
              <Link to={accountTo}>
                {loggedIn && canEnter ? <LayoutDashboard size={16} /> : <LogIn size={16} />}
                {loggedIn ? (canEnter ? 'Comunidad' : 'Mi cuenta') : 'Entrar'}
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="ce-main">
        <div className="ce-ad">
          <HomePromoBannerCarousel />
        </div>
        <div id="destacadas" className="ce-featured">
          <DestacadasCarousel />
        </div>
        <section className="ce-hero" aria-labelledby="ce-hero-title">
          <div className="ce-hero-copy">
            <p className="ce-eyebrow">Directorio nacional · Chile</p>
            <h1 id="ce-hero-title">
              Habitaciones para <span>escort</span> y piezas escort en Chile
            </h1>
            <p>
              Encuentra habitaciones por ciudad, cotiza hospedaje y contacta directamente. Comparte
              información y apoyo entre colegas en nuestra comunidad privada.
            </p>
            <div className="ce-hero-actions">
              <a className="ce-primary ce-action" href="#habitaciones">
                <Search size={19} /> Buscar habitaciones
              </a>
              <Link className="ce-secondary ce-action" to={communityTo}>
                <Users size={19} /> {communityLabel} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="ce-hero-art" aria-hidden="true" />
        </section>
        <section id="habitaciones" className="ce-directory" aria-labelledby="ce-directory-title">
          <div className="ce-search-panel">
            <div className="ce-section-heading">
              <MapPin size={25} />
              <div>
                <h2 id="ce-directory-title">Busca por ciudad</h2>
                <p>Explora las publicaciones del directorio nacional.</p>
              </div>
            </div>
            <div className="ce-search-field">
              <Search size={20} aria-hidden="true" />
              <input
                id="ce-city-search"
                type="search"
                aria-label="Filtrar ciudades"
                placeholder="Ej: Chillán, Concepción, Santiago…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda">
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
          <div className="ce-directory-heading">
            <h2>Explora las ciudades</h2>
            <span aria-live="polite">
              {loadingCities || isError
                ? ''
                : search.trim()
                  ? `${filtered.length} ciudades`
                  : `${totalPublic} publicaciones`}
            </span>
          </div>
          {loadingCities ? (
            <div className="ce-city-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="ce-empty" role="alert">
              No pudimos cargar las ciudades.{' '}
              <button type="button" onClick={() => void refetch()}>
                Reintentar
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="ce-empty" role="status">
              {search.trim()
                ? 'No encontramos ciudades con ese nombre.'
                : 'Aún no hay habitaciones públicas publicadas.'}
            </p>
          ) : (
            <div className="ce-city-grid">
              {filtered.map((c) => (
                <Link
                  key={c.id}
                  to={habitacionesEscortCityPath(c.slug)}
                  className="ce-city"
                  title={`Habitaciones o piezas para escort en ${c.name}`}
                >
                  <MapPin size={17} />
                  <span>
                    <strong>{c.name}</strong>
                    <small>
                      {c.count} {c.count === 1 ? 'publicación' : 'publicaciones'}
                    </small>
                  </span>
                  <ChevronRight size={16} />
                </Link>
              ))}
            </div>
          )}
        </section>
        <div id="guias" className="ce-content-panel">
          <AnunciosGuidesSection />
        </div>
        <div id="seguridad" className="ce-safety">
          <SafetyTipsSection />
        </div>
        <HomeFooter />
      </main>
      <nav className="ce-bottom-nav" aria-label="Navegación móvil">
        <a href="#inicio" aria-current={activeSection === '#inicio' ? 'location' : undefined}>
          <Home size={21} />
          <span>Inicio</span>
        </a>
        <a
          href="#habitaciones"
          aria-current={activeSection === '#habitaciones' ? 'location' : undefined}
        >
          <Search size={21} />
          <span>Buscar</span>
        </a>
        <a
          href="#destacadas"
          aria-current={activeSection === '#destacadas' ? 'location' : undefined}
        >
          <BedDouble size={21} />
          <span>Destacadas</span>
        </a>
        <Link to={communityTo}>
          <Users size={21} />
          <span>Comunidad</span>
        </Link>
        <Link to={accountTo}>
          <UserRound size={21} />
          <span>Mi cuenta</span>
        </Link>
      </nav>
    </div>
  )
}
