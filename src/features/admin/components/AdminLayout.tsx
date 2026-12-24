import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LockKeyhole, Users, MapPin, Home, MessageCircle, ImageIcon, Inbox } from 'lucide-react'
import { AdminTasks } from './AdminTasks'

const TABS = [
  { to: '/admin/users', label: 'Usuarios', icon: Users },
  { to: '/admin/cities', label: 'Ciudades', icon: MapPin },
  { to: '/admin/casas', label: 'Casas', icon: Home },
  { to: '/admin/publicadores', label: 'Publicadores', icon: MessageCircle },
  { to: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { to: '/admin/contacto', label: 'Contacto', icon: Inbox },
]

export function AdminLayout() {
  const { pathname } = useLocation()
  const dashboard = pathname.replace(/\/$/, '') === '/admin'
  const links = (
    <nav className="v3-modules" aria-label="Administración">
      {TABS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to}>
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  )
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {dashboard ? (
        <>
          <div>
            <div className="v3-tag">
              <LockKeyhole /> Solo administración
            </div>
            <h1 className="page-title">Administración</h1>
            <p className="page-subtitle">Revisa las solicitudes y gestiona la comunidad.</p>
          </div>
          <div className="v3-feed">
            <div>
              <h2 className="section-title mb-3">Por revisar</h2>
              <AdminTasks />
            </div>
            <div>
              <h2 className="section-title mb-3">Gestionar</h2>
              {links}
            </div>
          </div>
        </>
      ) : (
        <>
          <NavLink className="text-accent text-sm" to="/admin">
            ← Administración
          </NavLink>
          <details key={pathname}>
            <summary className="cursor-pointer font-semibold py-2">Secciones del panel</summary>
            <AdminTasks />
            <div className="mt-3">{links}</div>
          </details>
        </>
      )}
      <Outlet />
    </div>
  )
}
