import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Home, Search, BedDouble, Users, UserRound, LayoutDashboard, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { HomeFooter } from './HomeFooter'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { canAccessCommunity } from '@/lib/account-access'
import '../home-landing.css'
import '../home-redesign.css'
import '../public-rooms.css'

export function PublicRoomsLayout({
  variant,
  children,
}: {
  variant: 'city' | 'room' | 'guide'
  children: ReactNode
}) {
  const { session, profile } = useAuth()
  const loggedIn = !!session
  const canEnter = profile ? canAccessCommunity(profile) : false
  const accountTo = loggedIn ? (canEnter ? '/feed' : '/cuenta-pendiente') : '/login'
  const communityTo = loggedIn ? accountTo : '/register'
  return (
    <div className={`home-landing ce-public public-rooms min-h-dvh ${variant}`}>
      <a className="sr-only focus:not-sr-only" href="#contenido">
        Saltar al contenido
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
            <Link to="/home#habitaciones">Habitaciones</Link>
            <Link to="/home#seguridad">Seguridad</Link>
            <Link to={communityTo}>Comunidad</Link>
          </nav>
          <div className="ce-header-actions">
            <Link className="ce-icon-btn" to="/home#habitaciones" aria-label="Buscar por ciudad">
              <Search size={20} />
            </Link>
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
      <main id="contenido" className="ce-main">
        {children}
        <HomeFooter />
      </main>
      <nav className="ce-bottom-nav" aria-label="Navegación móvil">
        <Link to="/home#inicio">
          <Home size={21} />
          <span>Inicio</span>
        </Link>
        <Link to="/home#habitaciones">
          <Search size={21} />
          <span>Buscar</span>
        </Link>
        <Link to="/home#destacadas">
          <BedDouble size={21} />
          <span>Destacadas</span>
        </Link>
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
