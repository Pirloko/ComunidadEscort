import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AvatarUpload } from '@/features/profile/components/AvatarUpload'
import {
  editProfileSchema,
  type EditProfileFormData,
} from '@/features/profile/schemas/profile.schema'
import { cityService } from '@/services/city.service'
import { profileService } from '@/services/profile.service'
import type { Profile } from '@/types/database'

interface ProfileEditFormProps {
  profile: Profile
  onSuccess: (profile: Profile) => void
}

export function ProfileEditForm({ profile, onSuccess }: ProfileEditFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      alias: profile.alias,
      description: profile.description ?? '',
    },
  })

  const description = useWatch({ control, name: 'description' })
  const onSubmit = async (data: EditProfileFormData) => {
    setError(null)

    try {
      if (data.alias.toLowerCase() !== profile.alias.toLowerCase()) {
        const available = await cityService.isAliasAvailable(data.alias)
        if (!available) {
          setError('Este alias ya está en uso.')
          return
        }
      }

      const updated = await profileService.updateProfile(profile.id, {
        alias: data.alias,
        description: data.description || null,
        avatar_url: avatarUrl,
      })

      onSuccess(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el perfil')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <AvatarUpload
        userId={profile.id}
        alias={profile.alias}
        currentUrl={avatarUrl}
        onUploaded={setAvatarUrl}
      />

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      <div className="space-y-2">
        <Label htmlFor="alias">Alias</Label>
        <Input id="alias" {...register('alias')} />
        {errors.alias && <p className="text-sm text-destructive">{errors.alias.message}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between gap-2">
          <Label htmlFor="description">Descripción (opcional)</Label>
          <small>{description?.length ?? 0}/500</small>
        </div>
        <Textarea
          id="description"
          placeholder="Cuéntanos un poco sobre ti..."
          rows={4}
          maxLength={500}
          {...register('description')}
        />
        <p className="text-xs text-muted-foreground">
          {profile.privacy_settings.show_description
            ? 'Visible para la comunidad'
            : 'Descripción oculta para otras integrantes'}
        </p>
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Guardar cambios
      </Button>
      <Link className="block text-center text-accent py-2" to={`/profile/${profile.alias}`}>
        Cancelar
      </Link>
    </form>
  )
}
