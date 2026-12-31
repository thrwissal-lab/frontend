import { useEffect, useState } from 'react'
import { statuts } from './statuts'
import Demandes from './Demandes'
import Charge from './Charge'
import Assiste from './Assiste'
import Agenda from './Agenda'
import Calendrier from './Calendrier'
import Notifications from './Notifications'
import { Historique, Services, Comptes } from './Gestion'
import './extra.css'
import { Profil, MotDePasse } from './Profil'

const textes = {
  fr: { profil: 'Mon profil', mdp: 'Mot de passe', rdv: 'Rendez-vous', demandes: 'Demandes', charge: 'Statistiques', reserver: 'Réserver',
    patients: 'Patients', services: 'Services', comptes: 'Comptes', total: 'Total', avenir: 'À venir',
    faits: 'Réalisés', absents: 'Absents', tous: 'Tous', chercher: 'Rechercher un patient',
    exporter: 'Exporter (Excel)', repartir: 'Répartir automatiquement', attribues: 'attribué(s)', patient: 'Patient',
    service: 'Service', date: 'Date', statut: 'Statut', action: 'Action', choisir: 'Choisir un infirmier',
    vide: 'Aucun rendez-vous', jour: "Aujourd'hui", semaine: 'Cette semaine', mois: 'Ce mois', tout: 'Tout' },
  ar: { profil: 'ملفي الشخصي', mdp: 'كلمة السر', rdv: 'المواعيد', demandes: 'الطلبات', charge: 'الإحصائيات', reserver: 'حجز',
    patients: 'المرضى', services: 'الخدمات', comptes: 'الحسابات', total: 'المجموع', avenir: 'القادمة',
    faits: 'المنجزة', absents: 'الغياب', tous: 'الكل', chercher: 'ابحث عن مريض', exporter: 'تصدير (Excel)',
    repartir: 'توزيع تلقائي', attribues: 'موعد معين', patient: 'المريض', service: 'الخدمة', date: 'التاريخ',
    statut: 'الحالة', action: 'إجراء', choisir: 'اختر ممرضا', vide: 'لا توجد مواعيد',
    jour: 'اليوم', semaine: 'هذا الأسبوع', mois: 'هذا الشهر', tout: 'الكل' }
}
const filtres = { tous: null, avenir: ['en_attente', 'confirme'], faits: ['termine'], absents: ['absent'] }
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

function dansPeriode(date, periode) {
  const d = new Date()
  if (periode === 'jour') return date === iso(d)
  if (periode === 'mois') return date.slice(0, 7) === iso(d).slice(0, 7)
  if (periode === 'semaine') {
    d.setDate(d.getDate() - (d.getDay() + 6) % 7)
    const debut = iso(d)
    d.setDate(d.getDate() + 6)
    return date >= debut && date <= iso(d)
  }
  return true
}

export default function Staff({ lang, user, api, onName }) {
  const t = textes[lang]
  const chef = user.role === 'chef'
  const base = chef ? '/api/chef' : '/api/infirmier'
  const [vue, setVue] = useState('rdv')
  const [liste, setListe] = useState([])
  const [infirmiers, setInfirmiers] = useState([])
  const [filtre, setFiltre] = useState('tous')
  const [periode, setPeriode] = useState('tout')
  const [recherche, setRecherche] = useState('')
  const [message, setMessage] = useState('')
  const erreur = e => setMessage(e.message)
  const charger = () => api(base + '/rendez-vous').then(setListe).catch(erreur)
  const chargerInfirmiers = () => api(base + '/infirmiers').then(setInfirmiers).catch(erreur)
  const rafraichir = () => { charger(); chargerInfirmiers() }

  useEffect(() => {
    charger()
    if (chef) chargerInfirmiers()
  }, [])

  async function modifier(id, body) {
    setMessage('')
    try { await api(`${base}/rendez-vous/${id}`, 'PATCH', body); charger() }
    catch (e) { erreur(e) }
  }

  async function repartir() {
    try {
      const d = await api('/api/chef/repartir', 'POST')
      setMessage(`${d.total} ${t.attribues}`)
      charger()
    } catch (e) { erreur(e) }
  }

  const filtrer = (l, f) => filtres[f] ? l.filter(r => filtres[f].includes(r.statut)) : l
  const visibles = filtrer(liste, filtre)
    .filter(r => r.patient.toLowerCase().includes(recherche.toLowerCase()))
  const periodique = liste.filter(r => dansPeriode(r.date_rdv, periode))
  const vues = chef
    ? ['rdv', 'demandes', 'charge', 'patients', 'services', 'comptes', 'profil', 'mdp']
    : ['rdv', 'reserver', 'patients', 'profil', 'mdp']

  function exporter() {
    const cellule = v => {
      let s = String(v ?? '')
      if (/^[=+\-@]/.test(s)) s = "'" + s
      return '"' + s.replaceAll('"', '""') + '"'
    }
    const lignes = [['Numéro', 'Service', 'Date', 'Heure', 'Statut', 'Infirmier'],
      ...liste.map(r => [r.id, r.nom_fr, r.date_rdv, r.heure_rdv, r.statut, r.infirmier])]
    const csv = '\uFEFF' + lignes.map(l => l.map(cellule).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const lien = document.createElement('a')
    lien.href = url
    lien.download = 'rendez-vous.csv'
    lien.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="dash">
      <nav className="side">
        {vues.map(v => <button key={v} className={vue === v ? 'actif' : ''}
          onClick={() => { setVue(v); setMessage(''); charger() }}>{t[v]}</button>)}
      </nav>
      <main className="main">
        <Notifications lang={lang} api={api} chef={chef} liste={liste} vue={vue} aller={setVue} />
        <h2>{user.nom}</h2>
        <p>{message}</p>
        {vue === 'demandes' && <Demandes lang={lang} api={api} onChange={chargerInfirmiers} />}
        {vue === 'charge' && <div className="ligne">
          {['jour', 'semaine', 'mois', 'tout'].map(p =>
            <button key={p} className={periode === p ? 'sans-print' : 'secondaire sans-print'}
              onClick={() => setPeriode(p)}>{t[p]}</button>)}
        </div>}
        {vue === 'charge' && <>
          <p>Centre de santé Essalam, Oujda | {t[periode]} | {new Date().toLocaleDateString('fr-FR')}</p>
          <Charge lang={lang} liste={periodique} />
          <button className="sans-print" onClick={() => window.print()}>
            {lang === 'fr' ? 'Imprimer / PDF' : 'طباعة / PDF'}
          </button>
        </>}
        {vue === 'reserver' && <Assiste lang={lang} api={api} onDone={charger} />}
        {vue === 'patients' && <Historique lang={lang} api={api} />}
        {vue === 'services' && <Services lang={lang} api={api} />}
        {vue === 'comptes' && <Comptes lang={lang} api={api} onChange={rafraichir} />}
        {vue === 'profil' && <Profil lang={lang} api={api} onName={onName} />}
        {vue === 'mdp' && <MotDePasse lang={lang} api={api} />}
        {vue === 'rdv' && <>
          <div className="stats">{Object.keys(filtres).map(f =>
            <div key={f}><b>{filtrer(liste, f).length}</b>{f === 'tous' ? t.total : t[f]}</div>)}</div>
          {!chef && <Agenda lang={lang} liste={liste} />}
          <Calendrier lang={lang} liste={liste} />
          <div className="outils">
            {Object.keys(filtres).map(f =>
              <button key={f} className={filtre === f ? 'actif' : ''} onClick={() => setFiltre(f)}>{t[f]}</button>)}
            <input placeholder={t.chercher} value={recherche} onChange={e => setRecherche(e.target.value)} />
            {chef && <button className="actif" onClick={exporter}>{t.exporter}</button>}
            {chef && <button className="actif" onClick={repartir}>{t.repartir}</button>}
          </div>
          <div className="table">
            <table>
              <thead><tr><th>{t.patient}</th><th>{t.service}</th><th>{t.date}</th><th>{t.statut}</th><th>{t.action}</th></tr></thead>
              <tbody>
                {!visibles.length && <tr><td colSpan="5">{t.vide}</td></tr>}
                {visibles.map(r => <tr key={r.id}>
                  <td>{r.patient}</td>
                  <td>{lang === 'ar' ? r.nom_ar : r.nom_fr}</td>
                  <td>{r.date_rdv} {r.heure_rdv}</td>
                  <td><span className={'badge ' + r.statut}>{statuts[lang][r.statut]}</span></td>
                  <td>{chef
                    ? <select value={r.infirmier_id || ''} disabled={!filtres.avenir.includes(r.statut)}
                        onChange={e => modifier(r.id, { infirmier_id: Number(e.target.value) })}>
                        <option value="" disabled>{t.choisir}</option>
                        {infirmiers.map(i => <option key={i.id} value={i.id}>{i.nom}</option>)}
                      </select>
                    : ['en_cours', 'termine', 'absent'].map(s =>
                        <button key={s} onClick={() => modifier(r.id, { statut: s })}>{statuts[lang][s]}</button>)}
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </>}
      </main>
    </div>
  )
}