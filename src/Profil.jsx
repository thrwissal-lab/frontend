import { useEffect, useState } from 'react'

export function Profil({ lang, api, onName }) {
  const fr = lang === 'fr'
  const [p, setP] = useState(null)
  const [message, setMessage] = useState('')
  useEffect(() => { api('/api/profil').then(setP).catch(e => setMessage(e.message)) }, [])
  const roles = { patient: fr ? 'Patient' : 'مريض', infirmier: fr ? 'Infirmier' : 'ممرض', chef: fr ? 'Infirmier chef' : 'رئيس الممرضين' }

  async function enregistrer() {
    try {
      const d = await api('/api/profil', 'PUT', { nom: p.nom })
      onName(d.nom)
      setMessage(fr ? 'Profil enregistré' : 'تم حفظ الملف')
    } catch (e) { setMessage(e.message) }
  }

  if (!p) return <p>{message}</p>
  return (
    <div className="form">
      <h3>{fr ? 'Mon profil' : 'ملفي الشخصي'}</h3>
      <label>{fr ? 'Nom complet' : 'الاسم الكامل'}</label>
      <input value={p.nom} onChange={e => setP({ ...p, nom: e.target.value })} />
      <p>{fr ? 'Téléphone' : 'الهاتف'} : {p.telephone}</p>
      <p>{fr ? 'Rôle' : 'الصفة'} : {roles[p.role]}</p>
      <button onClick={enregistrer}>{fr ? 'Enregistrer' : 'حفظ'}</button>
      <p>{message}</p>
    </div>
  )
}

export function MotDePasse({ lang, api }) {
  const fr = lang === 'fr'
  const [form, setForm] = useState({ ancien: '', nouveau: '' })
  const [message, setMessage] = useState('')
  const champ = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function changer() {
    try {
      await api('/api/mot-de-passe', 'POST', form)
      setForm({ ancien: '', nouveau: '' })
      setMessage(fr ? 'Mot de passe modifié' : 'تم تغيير كلمة السر')
    } catch (e) { setMessage(e.message) }
  }

  return (
    <div className="form">
      <h3>{fr ? 'Mot de passe' : 'كلمة السر'}</h3>
      <input name="ancien" type="password" value={form.ancien} onChange={champ}
        placeholder={fr ? 'Ancien mot de passe' : 'كلمة السر الحالية'} />
      <input name="nouveau" type="password" value={form.nouveau} onChange={champ}
        placeholder={fr ? 'Nouveau (8 caractères min.)' : 'الجديدة (8 أحرف على الأقل)'} />
      <button onClick={changer}>{fr ? 'Modifier' : 'تغيير'}</button>
      <p>{message}</p>
    </div>
  )
}