import { useEffect, useState } from 'react'
import { statuts } from './statuts'

const textes = {
  fr: { total: 'Total', avenir: 'À venir', faits: 'Réalisés', absents: 'Absents', patient: 'Patient',
    service: 'Service', date: 'Date', statut: 'Statut', action: 'Action', choisir: 'Choisir un infirmier' },
  ar: { total: 'المجموع', avenir: 'القادمة', faits: 'المنجزة', absents: 'الغياب', patient: 'المريض',
    service: 'الخدمة', date: 'التاريخ', statut: 'الحالة', action: 'إجراء', choisir: 'اختر ممرضا' }
}

export default function Staff({ lang, user, api }) {
  const t = textes[lang]
  const chef = user.role === 'chef'
  const base = chef ? '/api/chef' : '/api/infirmier'
  const [liste, setListe] = useState([])
  const [infirmiers, setInfirmiers] = useState([])
  const [message, setMessage] = useState('')
  const charger = () => api(base + '/rendez-vous').then(setListe).catch(e => setMessage(e.message))

  useEffect(() => {
    charger()
    if (chef) api(base + '/infirmiers').then(setInfirmiers).catch(e => setMessage(e.message))
  }, [])

  async function modifier(id, body) {
    setMessage('')
    try { await api(`${base}/rendez-vous/${id}`, 'PATCH', body); charger() }
    catch (e) { setMessage(e.message) }
  }

  const compte = (...s) => liste.filter(r => s.includes(r.statut)).length
  const stats = [[t.total, liste.length], [t.avenir, compte('en_attente', 'confirme')],
    [t.faits, compte('termine')], [t.absents, compte('absent')]]

  return (
    <section>
      <h2>{user.nom}</h2>
      <div className="stats">{stats.map(([nom, n]) => <div key={nom}><b>{n}</b>{nom}</div>)}</div>
      <p>{message}</p>
      <div className="table">
        <table>
          <thead><tr><th>{t.patient}</th><th>{t.service}</th><th>{t.date}</th><th>{t.statut}</th><th>{t.action}</th></tr></thead>
          <tbody>{liste.map(r => <tr key={r.id}>
            <td>{r.patient}</td>
            <td>{lang === 'ar' ? r.nom_ar : r.nom_fr}</td>
            <td>{r.date_rdv} {r.heure_rdv}</td>
            <td>{statuts[lang][r.statut]}</td>
            <td>{chef
              ? <select value={r.infirmier_id || ''} disabled={!['en_attente', 'confirme'].includes(r.statut)}
                  onChange={e => modifier(r.id, { infirmier_id: Number(e.target.value) })}>
                  <option value="" disabled>{t.choisir}</option>
                  {infirmiers.map(i => <option key={i.id} value={i.id}>{i.nom}</option>)}
                </select>
              : ['en_cours', 'termine', 'absent'].map(s =>
                  <button key={s} onClick={() => modifier(r.id, { statut: s })}>{statuts[lang][s]}</button>)}
            </td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  )
}