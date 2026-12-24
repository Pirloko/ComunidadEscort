import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, MessageCircle, Megaphone } from 'lucide-react'
import { Avatar } from '@/components/shared/Avatar'
import { Button } from '@/components/ui/button'
import { ANUNCIOS_GUIDES, anunciosGuidePath } from '@/features/home/data/anuncios-guides'
import { whatsappUrl } from '@/lib/habitaciones'
import { publisherService } from '@/services/publisher.service'
import type { RecommendedPublisher } from '@/types/admin'

function shufflePublishers(list: RecommendedPublisher[]): RecommendedPublisher[] {
  const next = [...list]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j]!, next[i]!]
  }
  return next
}

export function AnunciosGuidesSection({ showPublishers = true }: { showPublishers?: boolean }) {
  return (
    <>
      <section className="space-y-4" aria-labelledby="guia-publicaciones-title">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="ce-section-icon h-6 w-6 shrink-0" aria-hidden="true" />
            <h2 id="guia-publicaciones-title" className="home-display home-section-title">
              Guía de publicaciones
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Aprende cómo funcionan las publicaciones y los avisos destacados en portales conocidos
            de Chile: planes TOP, subidas diarias, historias y diferencias de visibilidad en el
            listado.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Cada guía explica en simple qué significa una publicación destacada, cómo se ve en el
            listado y qué opciones de promoción suelen ofrecer sitios como Chimbis, Skokka, Sexosur,
            Locanto, Escorcitas, Wenas y Gemidos — útil si publicas o quieres entender mejor el
            mercado de avisos.
          </p>
        </div>
        <div className="ce-guide-links flex flex-wrap gap-2">
          {ANUNCIOS_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              to={anunciosGuidePath(guide)}
              className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-card/80 px-3.5 text-sm font-medium text-foreground transition hover:border-accent/45 hover:bg-accent/10"
            >
              {guide.name}
            </Link>
          ))}
        </div>
        {showPublishers && <RecommendedPublishersSection />}
      </section>
    </>
  )
}

export function RecommendedPublishersSection() {
  const { data: publishers = [] } = useQuery({
    queryKey: ['recommended-publishers'],
    queryFn: () => publisherService.listActive(),
    staleTime: 1000 * 60 * 5,
  })
  const shuffledPublishers = useMemo(() => shufflePublishers(publishers), [publishers])
  if (!shuffledPublishers.length) return null
  return (
    <section
      id="publicadores"
      className="space-y-3 border-t border-white/10 pt-4"
      aria-labelledby="publicadores-title"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <Megaphone className="ce-section-icon h-6 w-6 shrink-0" aria-hidden="true" />
          <h3 id="publicadores-title" className="home-display home-section-title">
            Publicadores recomendados
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">Contacto directo por WhatsApp.</p>
      </div>
      <ul className="space-y-2">
        {shuffledPublishers.map((p) => (
          <li
            key={p.id}
            className="ce-publisher-row flex items-center gap-3 rounded-xl border border-white/10 bg-card/70 px-3 py-2.5"
          >
            <Avatar
              src={p.logo_url}
              alias={p.name}
              size="md"
              className="h-11 w-11 shrink-0 border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold text-foreground">{p.name}</p>
              {p.note && <p className="break-words text-xs text-muted-foreground">{p.note}</p>}
            </div>
            <Button
              asChild
              size="sm"
              className="habitacion-cta-primary h-11 shrink-0 gap-1.5 rounded-lg px-3 text-xs font-semibold text-white"
            >
              <a
                href={whatsappUrl(
                  p.whatsapp,
                  `Hola ${p.name}, vi tu número de contacto desde Comunidadescort.cl`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
