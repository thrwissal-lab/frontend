import { useEffect, useState } from 'react'
import { statuts } from './statuts'

const textes = {
  fr: { prendre: 'Prendre un rendez-vous', mes: 'Mes rendez-vous', service: 'Service', quand: 'Date et heure',
    fin: 'Confirmation', suivant: 'Suivant', retour: 'Retour', reserver: 'Confirmer', annuler: 'Annuler',
    ok: 'Votre rendez-vous est enregistré', ref: 'Référence', vide: 'Aucun rendez-vous' },
  ar: { prendre: 'حجز موعد', mes: 'مواعيدي', service: 'الخدمة', quand: 'التاريخ والساعة',
    fin: 'التأكيد', suivant: 'التالي', retour: 'رجوع', reserver: 'تأكيد', annuler: 'إلغاء',
    ok: 'تم تسجيل موعدك', ref: 'المرجع', vide: 'لا توجد مواعيد' }
}
const heures = []
for (let h = 8; h < 16; h++) for (const m of ['00', '30']) heures.push(`${String(h).padStart(2, '0')}:${m}`)
const debut = { service_id: '', date: '', heure: '08:00' }

export default function Patient({ lang, user, services, api }) {
  const t = textes[lang]
  const [vue, setVue] = useState('prendre')
  const [etape, setEtape] = useState(1)
  const [form, setForm] = useState(debut)
  const [ref, setRef] = useState('')
  const [liste, setListe] = useState([])
  const [message, setMessage] = useState('')
  const erreur = e => setMessage(e.message)
  const charger = () => api('/api/rendez-vous').then(setListe).catch(erreur)
  useEffect(() => { charger() }, [])

  async function reserver() {
    setMessage('')
    try {
      const data = await api('/api/rendez-vous', 'POST', form)
      setRef(data.reference)
      setEtape(3)
      charger()
    } catch (e) { erreur(e) }
  }

  async function annuler(reference) {
    setMessage('')
    try { await api('/api/rendez-vous/' + reference, 'DELETE'); charger() }
    catch (e) { erreur(e) }
  }

  function aller(v) {
    setVue(v); setEtape(1); setForm(debut); setMessage('')
  }

  return (
    <div className="dash">
      <nav className="side">
        {['prendre', 'mes'].map(v =>
          <button key={v} className={vue === v ? 'actif' : ''} onClick={() => aller(v)}>{t[v]}</button>)}
      </nav>
      <main className="main">
        <h2>{user.nom}</h2>
        <p>{message}</p>
        {vue === 'prendre' && <>
          <div className="etapes">{[t.service, t.quand, t.fin].map((nom, i) =>
            <span key={nom} className={etape === i + 1 ? 'actif' : ''}>{i + 1}. {nom}</span>)}</div>
          {etape === 1 && <>
            <ul>{services.map(s => <li key={s.id}
              className={'choix' + (form.service_id === s.id ? ' actif' : '')}>
              <button onClick={() => setForm({ ...form, service_id: s.id })}>
                {lang === 'ar' ? s.nom_ar : s.nom_fr}</button></li>)}</ul>
            <button disabled={!form.service_id} onClick={() => setEtape(2)}>{t.suivant}</button>
          </>}
          {etape === 2 && <div className="form">
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            <select value={form.heure} onChange={e => setForm({ ...form, heure: e.target.value })}>
              {heures.map(h => <option key={h}>{h}</option>)}
            </select>
            <button onClick={reserver} disabled={!form.date}>{t.reserver}</button>
            <button onClick={() => setEtape(1)}>{t.retour}</button>
          </div>}
          {etape === 3 && <div className="form">
            <h3>✓ {t.ok}</h3>
            <p>{form.date} {form.heure}</p>
            <p>{t.ref} : {ref}</p>
            <button onClick={() => aller('mes')}>{t.mes}</button>
          </div>}
        </>}
        {vue === 'mes' && <>
          {!liste.length && <p>{t.vide}</p>}
          <ul>{liste.map(r => <li key={r.reference}>
            <h3>{lang === 'ar' ? r.nom_ar : r.nom_fr}</h3>
            <p>{r.date_rdv} {r.heure_rdv}</p>
            <p>{r.reference}</p>
            <p><span className={'badge ' + r.statut}>{statuts[lang][r.statut]}</span></p>
            {['en_attente', 'confirme'].includes(r.statut) &&
              <button onClick={() => annuler(r.reference)}>{t.annuler}</button>}
          </li>)}</ul>
        </>}
      </main>
    </div>
  )
}