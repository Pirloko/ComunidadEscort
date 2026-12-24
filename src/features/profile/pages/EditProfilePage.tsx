import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ProfileEditForm } from '@/features/profile/components/ProfileEditForm'

export function EditProfilePage() {
  const navigate = useNavigate()
  const { profile, refreshProfile } = useAuth()

  const queryClient = useQueryClient()
  if (!profile) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link className="inline-flex text-sm text-accent py-1" to={`/profile/${profile.alias}`}>
        ← Mi perfil
      </Link>
      <h1 className="page-title">Editar perfil</h1>
      <Card>
        <CardHeader>
          <CardDescription>Actualiza tu alias y avatar. Tu email nunca es público.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileEditForm
            profile={profile}
            onSuccess={async (updated) => {
              await Promise.all([
                refreshProfile(),
                queryClient.invalidateQueries({ queryKey: ['profile'] }),
              ])
              navigate(`/profile/${updated.alias}`)
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
