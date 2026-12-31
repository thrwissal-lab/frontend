import { useEffect, useState } from 'react'
import { statuts } from './statuts'

export function Historique({ lang, api }) {
  const fr = lang === 'fr'
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')
  const [id, setId] = useState(null)
  useEffect(() => { api('/api/historique').then(setRows).catch(console.error) }, [])
  const patients = [...new Map(rows.map(r => [r.patient_id, r])).values()]
    .filter(p => (p.nom + p.telephone).toLowerCase().includes(q.toLowerCase()))
  const visites = rows.filter(r => r.patient_id === id)
  return <>
    <input placeholder={fr ? 'Nom ou téléphone' : 'الاسم أو الهاتف'} value={q} onChange={e => setQ(e.target.value)} />
    <div className="ligne">{patients.map(p =>
      <button key={p.patient_id} className="secondaire" onClick={() => setId(p.patient_id)}>{p.nom} | {p.telephone}</button>)}</div>
    {id && <>
      <p>{fr ? 'Absences' : 'الغياب'} : {visites.filter(v => v.statut === 'absent').length}</p>
      <ul>{visites.map(v => <li key={v.id}>{v.date_rdv} {v.heure_rdv}<br />
        {fr ? v.nom_fr : v.nom_ar}<br />{statuts[lang][v.statut]}</li>)}</ul>
    </>}
  </>
}

export function Services({ lang, api }) {
  const fr = lang === 'fr'
  const [liste, setListe] = useState([])
  const [nouveau, setNouveau] = useState({ nom_fr: '', nom_ar: '' })
  const [message, setMessage] = useState('')
  const charger = () => api('/api/chef/services').then(setListe).catch(e => setMessage(e.message))
  useEffect(() => { charger() }, [])
  const editer = (id, champ, v) => setListe(liste.map(s => s.id === id ? { ...s, [champ]: v } : s))
  async function envoyer(url, methode, body) {
    try {
      await api(url, methode, body)
      setMessage(methode === 'DELETE' ? (fr ? 'Supprimé' : 'تم الحذف') : (fr ? 'Enregistré' : 'تم الحفظ'))
      if (methode === 'POST') setNouveau({ nom_fr: '', nom_ar: '' })
      charger()
    } catch (e) { setMessage(e.message) }
  }
  const champs = (s, change) => ['nom_fr', 'nom_ar'].map(c =>
    <input key={c} value={s[c]} placeholder={c === 'nom_fr' ? 'Français' : 'العربية'} onChange={e => change(c, e.target.value)} />)
  return <>
    <p>{message}</p>
    {liste.map(s => <div className="ligne" key={s.id}>
      {champs(s, (c, v) => editer(s.id, c, v))}
      <label><input type="checkbox" checked={!!s.actif} onChange={e => editer(s.id, 'actif', e.target.checked)} /> {fr ? 'Actif' : 'مفعل'}</label>
      <button onClick={() => envoyer('/api/chef/services/' + s.id, 'PUT', s)}>{fr ? 'Enregistrer' : 'حفظ'}</button>
      <button className="danger" onClick={() => window.confirm(fr ? 'Supprimer ce service ?' : 'حذف هذه الخدمة؟') &&
        envoyer('/api/chef/services/' + s.id, 'DELETE')}>{fr ? 'Supprimer' : 'حذف'}</button>
    </div>)}
    <div className="ligne">
      {champs(nouveau, (c, v) => setNouveau({ ...nouveau, [c]: v }))}
      <button onClick={() => envoyer('/api/chef/services', 'POST', nouveau)}>{fr ? 'Ajouter' : 'إضافة'}</button>
    </div>
  </>
}

export function Comptes({ lang, api, onChange }) {
  const fr = lang === 'fr'
  const [liste, setListe] = useState([])
  const charger = () => api('/api/chef/comptes').then(setListe).catch(console.error)
  useEffect(() => { charger() }, [])
  async function basculer(c) {
    await api('/api/chef/comptes/' + c.id, 'PATCH', { actif: !c.actif })
    charger()
    onChange()
  }
  return <ul>{liste.map(c => <li key={c.id}>{c.nom}<br />{c.telephone}<br />
    <button className={c.actif ? 'danger' : ''} onClick={() => basculer(c)}>
      {c.actif ? (fr ? 'Désactiver' : 'تعطيل') : (fr ? 'Réactiver' : 'تفعيل')}</button></li>)}</ul>
}