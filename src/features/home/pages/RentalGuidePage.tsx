import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PublicRoomsLayout } from '../components/PublicRoomsLayout'
import { rentalGuide as guide } from '@/lib/rental-guide'
import { setDocumentMeta } from '@/lib/seo-habitaciones'

export function RentalGuidePage() {
  useEffect(() => setDocumentMeta(guide), [])
  return (
    <PublicRoomsLayout variant="guide">
      <Link className="habitacion-back-link" to="/home#habitaciones">
        ← Volver al directorio
      </Link>
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header className="cityhead">
          <p className="ce-eyebrow">Guía de arriendo · Chile</p>
          <h1>{guide.title}</h1>
        </header>
        {guide.sections.map(([title, body]) => (
          <section key={title} className="space-y-2">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="whitespace-pre-line leading-7 text-[#ded4e6]">{body}</p>
          </section>
        ))}
        <Link className="ce-primary ce-action" to="/home#habitaciones">
          Buscar habitaciones por ciudad
        </Link>
      </div>
    </PublicRoomsLayout>
  )
}
