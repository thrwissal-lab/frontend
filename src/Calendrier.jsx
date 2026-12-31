import { useState } from 'react'
import { statuts } from './statuts'

export default function Calendrier({ lang, liste }) {
  const fr = lang === 'fr'
  const locale = fr ? 'fr-FR' : 'ar-MA'
  const [mois, setMois] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [jour, setJour] = useState('')
  const an = mois.getFullYear()
  const m = mois.getMonth()
  const deux = n => String(n).padStart(2, '0')
  const cle = n => `${an}-${deux(m + 1)}-${deux(n)}`
  const vides = (mois.getDay() + 6) % 7
  const total = new Date(an, m + 1, 0).getDate()
  const aller = pas => { setMois(new Date(an, m + pas, 1)); setJour('') }

  return (
    <div className="calendrier">
      <div className="cal-titre">
        <button onClick={() => aller(-1)}>{fr ? 'Précédent' : 'السابق'}</button>
        <strong>{mois.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
        <button onClick={() => aller(1)}>{fr ? 'Suivant' : 'التالي'}</button>
      </div>
      <div className="cal-grille">
        {[...Array(7)].map((_, i) => <b key={i}>
          {new Date(2024, 0, i + 1).toLocaleDateString(locale, { weekday: 'short' })}</b>)}
        {[...Array(vides)].map((_, i) => <span key={'v' + i} />)}
        {[...Array(total)].map((_, i) => {
          const d = cle(i + 1)
          const n = liste.filter(r => r.date_rdv === d).length
          return <button key={d} className={jour === d ? 'choisi' : n ? 'plein' : ''} onClick={() => setJour(d)}>
            {i + 1}{n > 0 && <small> ({n})</small>}
          </button>
        })}
      </div>
      {jour && <ul>{liste.filter(r => r.date_rdv === jour).map(r => <li key={r.id}>
        {r.heure_rdv} | {r.patient} | {fr ? r.nom_fr : r.nom_ar} | {statuts[lang][r.statut]}
      </li>)}</ul>}
    </div>
  )
}