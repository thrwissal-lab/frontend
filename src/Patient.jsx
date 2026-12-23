import { useEffect, useState } from 'react'
import { statuts } from './statuts'

const textes = {
  fr: { bonjour: 'Bonjour', prendre: 'Prendre un rendez-vous', service: 'Service', reserver: 'Réserver',
    mes: 'Mes rendez-vous', ok: 'Rendez-vous enregistré : ', erreur: 'Créneau non disponible' },
  ar: { bonjour: 'مرحبا', prendre: 'حجز موعد', service: 'الخدمة', reserver: 'احجز',
    mes: 'مواعيدي', ok: 'تم تسجيل الموعد: ', erreur: 'الموعد غير متاح' }
}
const heures = []
for (let h = 8; h < 16; h++) for (const m of ['00', '30']) heures.push(`${String(h).padStart(2, '0')}:${m}`)

export default function Patient({ lang, user, services, api }) {
  const t = textes[lang]
  const [liste, setListe] = useState([])
  const [form, setForm] = useState({ service_id: '', date: '', heure: '08:00' })
  const [message, setMessage] = useState('')
  const champ = e => setForm({ ...form, [e.target.name]: e.target.value })
  const charger = () => api('/api/rendez-vous').then(setListe).catch(e => setMessage(e.message))
  useEffect(() => { charger() }, [])

  async function reserver() {
    try {
      const data = await api('/api/rendez-vous', 'POST', form)
      setMessage(t.ok + data.reference)
      charger()
    } catch (e) { setMessage(lang === 'fr' ? e.message : t.erreur) }
  }

  return <>
    <section className="form">
      <h2>{t.bonjour} {user.nom}</h2>
      <h3>{t.prendre}</h3>
      <select name="service_id" value={form.service_id} onChange={champ}>
        <option value="">{t.service}</option>
        {services.map(s => <option key={s.id} value={s.id}>{lang === 'ar' ? s.nom_ar : s.nom_fr}</option>)}
      </select>
      <input type="date" name="date" value={form.date} onChange={champ} />
      <select name="heure" value={form.heure} onChange={champ}>
        {heures.map(h => <option key={h}>{h}</option>)}
      </select>
      <button onClick={reserver}>{t.reserver}</button>
      <p>{message}</p>
    </section>
    <section>
      <h2>{t.mes}</h2>
      <ul>{liste.map(r => <li key={r.reference}>
        {r.date_rdv} {r.heure_rdv} | {lang === 'ar' ? r.nom_ar : r.nom_fr} | {statuts[lang][r.statut]} | {r.reference}
      </li>)}</ul>
    </section>
  </>
}