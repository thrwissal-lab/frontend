import { useEffect, useState } from 'react'
import { statuts } from './statuts'
import './extra.css'
import { Profil, MotDePasse } from './Profil'

const textes = {
  fr: { profil: 'Mon profil', mdp: 'Mot de passe', bonjour: 'Bonjour', prendre: 'Prendre un rendez-vous', mes: 'Mes rendez-vous', service: 'Service',
    quand: 'Date et heure', fin: 'Confirmation', suivant: 'Continuer', retour: 'Retour', reserver: 'Confirmer',
    modifier: 'Modifier', annuler: 'Annuler', sur: 'Annuler ce rendez-vous ?', ok: 'Rendez-vous enregistré',
    ref: 'Référence', vide: 'Aucun rendez-vous', recu: 'Reçu (PDF)' },
  ar: { profil: 'ملفي الشخصي', mdp: 'كلمة السر', bonjour: 'مرحبا', prendre: 'حجز موعد', mes: 'مواعيدي', service: 'الخدمة', quand: 'التاريخ والساعة',
    fin: 'التأكيد', suivant: 'متابعة', retour: 'رجوع', reserver: 'تأكيد', modifier: 'تغيير', annuler: 'إلغاء',
    sur: 'هل تريد إلغاء الموعد؟', ok: 'تم تسجيل الموعد', ref: 'المرجع', vide: 'لا توجد مواعيد', recu: 'الوصل (PDF)' }
}
const heures = []
for (let h = 8; h < 16; h++) for (const m of ['00', '30']) heures.push(`${String(h).padStart(2, '0')}:${m}`)
const debut = { service_id: '', date: '', heure: '' }

export default function Patient({ lang, user, services, api, onName }) {
  const t = textes[lang]
  const [vue, setVue] = useState('prendre')
  const [etape, setEtape] = useState(1)
  const [form, setForm] = useState(debut)
  const [modif, setModif] = useState(null)
  const [pris, setPris] = useState([])
  const [liste, setListe] = useState([])
  const [recu, setRecu] = useState(null)
  const [message, setMessage] = useState('')
  const erreur = e => setMessage(e.message)
  const charger = () => api('/api/rendez-vous').then(setListe).catch(erreur)
  const nom = s => lang === 'ar' ? s.nom_ar : s.nom_fr

  useEffect(() => { charger() }, [])
  useEffect(() => {
    if (form.service_id && form.date)
      api(`/api/creneaux?service_id=${form.service_id}&date=${form.date}`).then(setPris).catch(erreur)
  }, [form.service_id, form.date, etape])
  useEffect(() => { if (recu) window.print() }, [recu])

  function aller(v) { setVue(v); setEtape(1); setForm(debut); setModif(null); setMessage('') }

  async function reserver() {
    setMessage('')
    try {
      if (modif) await api('/api/rendez-vous/' + modif, 'PATCH', form)
      else await api('/api/rendez-vous', 'POST', form)
      await charger()
      aller('mes')
      setMessage(t.ok)
    } catch (e) { erreur(e) }
  }

  function changer(r) {
    const s = services.find(s => s.nom_fr === r.nom_fr)
    if (!s) return
    setModif(r.reference)
    setForm({ service_id: s.id, date: r.date_rdv, heure: '' })
    setVue('prendre'); setEtape(2); setMessage('')
  }

  async function annuler(reference) {
    if (!window.confirm(t.sur)) return
    try { await api('/api/rendez-vous/' + reference, 'DELETE'); charger() }
    catch (e) { erreur(e) }
  }

  return (
    <div className="dash">
      <nav className="side">
        {['prendre', 'mes', 'profil', 'mdp'].map(v =>
          <button key={v} className={vue === v ? 'actif' : ''} onClick={() => aller(v)}>{t[v]}</button>)}
      </nav>
      <main className="main">
        <h2>{t.bonjour}, {user.nom}</h2>
        {message && <p className="alerte">{message}</p>}
        {vue === 'prendre' && <div className="panneau">
          <div className="etapes">{[t.service, t.quand].map((titre, i) =>
            <button key={titre} className={etape === i + 1 ? 'actif' : ''} disabled={i + 1 > etape || !!modif}
              onClick={() => setEtape(i + 1)}>{i + 1}. {titre}</button>)}</div>
          {etape === 1 && <>
            <ul>{services.map(s => <li key={s.id} className={'choix' + (form.service_id === s.id ? ' actif' : '')}>
              <button onClick={() => setForm({ ...form, service_id: s.id, heure: '' })}>{nom(s)}</button></li>)}</ul>
            <div className="actions">
              <button disabled={!form.service_id} onClick={() => setEtape(2)}>{t.suivant}</button>
            </div>
          </>}
          {etape === 2 && <>
            <input type="date" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value, heure: '' })} />
            {form.date && <div className="creneaux">{heures.map(h =>
              <button key={h} disabled={pris.includes(h)} className={form.heure === h ? 'actif' : ''}
                onClick={() => setForm({ ...form, heure: h })}>{h}</button>)}</div>}
            <div className="actions">
              <button className="secondaire" onClick={() => modif ? aller('mes') : setEtape(1)}>{t.retour}</button>
              <button disabled={!form.heure} onClick={reserver}>{t.reserver}</button>
            </div>
          </>}
        </div>}
        {vue === 'profil' && <Profil lang={lang} api={api} onName={onName} />}
        {vue === 'mdp' && <MotDePasse lang={lang} api={api} />}
        {vue === 'mes' && <>
          {!liste.length && <p>{t.vide}</p>}
          <ul className="rdvs">{liste.map(r => <li key={r.reference}>
            <span className={'badge ' + r.statut}>{statuts[lang][r.statut]}</span>
            <h3>{nom(r)}</h3>
            <p>{r.date_rdv} {r.heure_rdv}</p>
            <small>{r.reference}</small>
            <div className="ligne">
              <button onClick={() => setRecu({ ...r })}>{t.recu}</button>
              {['en_attente', 'confirme'].includes(r.statut) && <>
                <button className="secondaire" onClick={() => changer(r)}>{t.modifier}</button>
                <button className="danger" onClick={() => annuler(r.reference)}>{t.annuler}</button>
              </>}
            </div>
          </li>)}</ul>
        </>}
        {recu && <div className="recu">
          <img src="/logo.png" alt="" width="140" />
          <h2>Centre de santé Essalam, Oujda</h2>
          <p>{user.nom}</p>
          <p>{nom(recu)}</p>
          <p>{recu.date_rdv} {recu.heure_rdv}</p>
          <p>{t.ref} : {recu.reference}</p>
          <p>{statuts[lang][recu.statut]}</p>
        </div>}
      </main>
    </div>
  )
}