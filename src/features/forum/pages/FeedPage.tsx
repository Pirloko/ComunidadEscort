import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ShieldCheck,
  BedDouble,
  ArrowRight,
  MessageSquarePlus,
  LockKeyhole,
  ChevronRight,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCard } from '@/features/alerts/components/AlertCard'
import { CasaReviewActivityCard } from '@/features/forum/components/CasaReviewActivityCard'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { alertService } from '@/services/alert.service'
import { resourceReviewService } from '@/services/resource-review.service'
import { AdminTasks } from '@/features/admin/components/AdminTasks'
import type { Alert } from '@/types/alerts'
import type { ResourceReview } from '@/types/resource-reviews'

type ActivityItem =
  | { kind: 'cliente'; at: string; alert: Alert }
  | { kind: 'casa'; at: string; review: ResourceReview }

const FEED_LIMIT = 8

export function FeedPage() {
  const { profile } = useAuth()

  const { data: alerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ['alerts', 'feed-activity'],
    queryFn: () => alertService.getApprovedAlerts({ limit: FEED_LIMIT }),
  })

  const { data: casaReviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['casa-reviews', 'feed-activity'],
    queryFn: () => resourceReviewService.getRecentHabitacionReviews(FEED_LIMIT),
  })

  const isLoading = alertsLoading || reviewsLoading

  const activity = useMemo(() => {
    const items: ActivityItem[] = [
      ...alerts.map((alert) => ({
        kind: 'cliente' as const,
        at: alert.created_at,
        alert,
      })),
      ...casaReviews.map((review) => ({
        kind: 'casa' as const,
        at: review.created_at,
        review,
      })),
    ]
    return items.sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, FEED_LIMIT)
  }, [alerts, casaReviews])

  return (
    <div className="v3-feed">
      <div className="space-y-4 min-w-0">
        <div className="v3-hero">
          <ShieldCheck className="v3-art" />
          <div className="v3-tag">
            <LockKeyhole /> Comunidad privada
          </div>
          <h1 className="page-title">
            Hola, <span>{profile?.alias}</span>
          </h1>
          <p>Un espacio para compartir experiencias y cuidarnos entre todas.</p>
        </div>
        <h2 className="section-title">¿Qué necesitas hoy?</h2>
        <div className="grid gap-3">
          {(
            [
              ['/alerts', ShieldCheck, 'Consultar un cliente', 'Busca reportes por celular.'],
              ['/casas', BedDouble, 'Buscar habitación', 'Compara casas y lee reseñas.'],
              [
                '/forum/new',
                MessageSquarePlus,
                'Compartir una experiencia',
                'Pregunta o aconseja en el foro.',
              ],
            ] as const
          ).map(([to, Icon, title, sub]) => (
            <Link key={to} to={to} className="v3-row">
              <Icon />
              <div>
                {title}
                <small>{sub}</small>
              </div>
              <ChevronRight />
            </Link>
          ))}
        </div>
      </div>
      <div className="space-y-6 min-w-0">
        {profile?.role === 'admin' && (
          <section>
            <div className="flex justify-between items-center mb-3">
              <h2 className="section-title">Administración</h2>
              <Link className="text-accent text-sm" to="/admin">
                Ver panel →
              </Link>
            </div>
            <AdminTasks />
          </section>
        )}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="section-title">Actividad reciente</h2>
            <Link
              to="/alerts/new"
              className="flex shrink-0 items-center gap-1 text-sm text-accent hover:underline"
            >
              Crear reporte <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading && <Skeleton className="h-36 rounded-xl" />}

          {!isLoading && activity.length === 0 && (
            <Card>
              <CardContent className="space-y-2 py-8 text-center text-sm text-muted-foreground">
                <p>Aún no hay actividad reciente.</p>
                <Link to="/forum" className="block text-accent">
                  Explorar el foro
                </Link>
                <Link to="/alerts/new" className="block text-accent hover:underline">
                  Reportar o recomendar un cliente
                </Link>
                <Link to="/casas" className="block text-primary hover:underline">
                  Reseñar una casa
                </Link>
              </CardContent>
            </Card>
          )}

          {!isLoading && activity.length > 0 && (
            <div className="grid gap-4">
              {activity.map((item) =>
                item.kind === 'cliente' ? (
                  <AlertCard key={`a-${item.alert.id}`} alert={item.alert} />
                ) : (
                  <CasaReviewActivityCard key={`r-${item.review.id}`} review={item.review} />
                ),
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
