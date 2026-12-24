import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Mail, UserRoundCheck } from 'lucide-react'
import { adminService } from '@/services/admin.service'
import { contactService } from '@/services/contact.service'

export function AdminTasks() {
  const users = useQuery({
    queryKey: ['admin-pending-users-count'],
    queryFn: () => adminService.getPendingUsersCount(),
    refetchInterval: 30000,
  })
  const contact = useQuery({
    queryKey: ['admin-contact-unread-count'],
    queryFn: () => contactService.getUnreadCount(),
    refetchInterval: 30000,
  })
  return (
    <div className="v3-tasks">
      {(
        [
          [
            users,
            'Solicitudes de acceso',
            'Revisar cuentas pendientes',
            '/admin/users?pending=1',
            UserRoundCheck,
          ],
          [contact, 'Mensajes de contacto', 'Abrir bandeja', '/admin/contacto', Mail],
        ] as const
      ).map(([query, title, sub, to, Icon]) => (
        <Link className="v3-row" key={to} to={to}>
          <Icon />
          <div>
            {title}
            <small>{query.isError ? 'No se pudo cargar el total' : sub}</small>
          </div>
          <strong>{query.data ?? '—'}</strong>
          <ChevronRight />
        </Link>
      ))}
    </div>
  )
}
