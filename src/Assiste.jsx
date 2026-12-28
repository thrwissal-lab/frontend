import { useEffect, useState } from 'react'

export default function Assiste({ lang, api, onDone }) {
  const fr = lang === 'fr'
  const [services, setServices] = useState([])
  const [form, setForm] = useState({ nom: '', telephone: '', service_id: '', date: '', heure: '08:00' })
  const [message, setMessage] = useState('')
  const champ = e => setForm({ ...form, [e.target.name]: e.target.value })

  useEffect(() => { fetch('/api/services').then(r => r.json()).then(setServices) }, [])

  async function reserver() {
    try {
      await api('/api/infirmier/rendez-vous', 'POST', form)
      setMessage(fr ? 'Rendez-vous enregistré' : 'تم تسجيل الموعد')
      onDone()
    } catch (e) { setMessage(e.message) }
  }

  return (
    <div className="form">
      <h3>{fr ? 'Réserver pour un patient' : 'حجز لفائدة مريض'}</h3>
      <input name="nom" placeholder={fr ? 'Nom du patient' : 'اسم المريض'} value={form.nom} onChange={champ} />
      <input name="telephone" placeholder={fr ? 'Téléphone' : 'الهاتف'} value={form.telephone} onChange={champ} />
      <select name="service_id" value={form.service_id} onChange={champ}>
        <option value="">{fr ? 'Service' : 'الخدمة'}</option>
        {services.map(s => <option key={s.id} value={s.id}>{fr ? s.nom_fr : s.nom_ar}</option>)}
      </select>
      <input type="date" name="date" value={form.date} onChange={champ} />
      <input type="time" name="heure" step="1800" value={form.heure} onChange={champ} />
      <button onClick={reserver}>{fr ? 'Réserver' : 'احجز'}</button>
      <p>{message}</p>
    </div>
  )
}