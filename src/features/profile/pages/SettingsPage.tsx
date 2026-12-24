import { Link, useOutletContext } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'

import { useAuth } from '@/features/auth/hooks/useAuth'
import { PrivacySettingsForm } from '@/features/profile/components/PrivacySettingsForm'

export function SettingsPage() {
  const { profile, refreshProfile } = useAuth()

  const { hidden, toggle } = useOutletContext<{
    hidden: boolean
    toggle: (value: boolean) => void
  }>()
  const queryClient = useQueryClient()
  if (!profile) {
    return (
      <div className="mx-auto max-w-lg">
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link className="inline-flex text-sm text-accent py-1" to={`/profile/${profile.alias}`}>
        ← Mi perfil
      </Link>
      <div>
        <h1 className="page-title">Configuración</h1>
        <p className="text-muted-foreground">Administra tu privacidad y preferencias.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Privacidad</CardTitle>
          <CardDescription>
            Controla qué información ven otros miembros de la comunidad.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PrivacySettingsForm
            profile={profile}
            onSuccess={() => {
              void refreshProfile()
              void queryClient.invalidateQueries({ queryKey: ['profile', profile.alias] })
            }}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Notificaciones</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4 justify-between">
          <div>
            <label htmlFor="counters">Ocultar contadores</label>
            <p className="text-sm text-muted-foreground">
              Oculta los números de la campana y del menú en este dispositivo.
            </p>
          </div>
          <Switch id="counters" checked={hidden} onCheckedChange={toggle} />
        </CardContent>
      </Card>
    </div>
  )
}
