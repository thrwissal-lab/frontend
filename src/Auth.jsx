import { useState } from 'react'

const textes = {
  fr: { connexion: 'Connexion', inscription: 'Créer un compte', nom: 'Nom complet', tel: 'Téléphone',
    mdp: 'Mot de passe (8 caractères min.)', ok: 'Compte créé, connectez-vous', erreur: 'Vérifiez les informations',
    inf: 'Je suis infirmier(e)', attente: 'Demande envoyée. Attendez la validation du chef.' },
  ar: { connexion: 'تسجيل الدخول', inscription: 'إنشاء حساب', nom: 'الاسم الكامل', tel: 'الهاتف',
    mdp: 'كلمة السر (8 أحرف على الأقل)', ok: 'تم إنشاء الحساب، سجل الدخول', erreur: 'تحقق من المعلومات',
    inf: 'أنا ممرض(ة)', attente: 'تم إرسال الطلب. في انتظار موافقة رئيس الممرضين.' }
}

export default function Auth({ lang, onLogin }) {
  const t = textes[lang]
  const [nouveau, setNouveau] = useState(false)
  const [infirmier, setInfirmier] = useState(false)
  const [form, setForm] = useState({ nom: '', telephone: '', mot_de_passe: '' })
  const [message, setMessage] = useState('')
  const champ = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function envoyer() {
    const url = !nouveau ? '/api/login' : infirmier ? '/api/demandes' : '/api/register'
    try {
      const r = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
      })
      const data = await r.json()
      if (!r.ok) return setMessage(lang === 'fr' ? data.error : t.erreur)
      if (nouveau) { setNouveau(false); setMessage(infirmier ? t.attente : t.ok) }
      else onLogin(data)
    } catch { setMessage(t.erreur) }
  }

  return (
    <section className="form">
      <h2>{nouveau ? t.inscription : t.connexion}</h2>
      {nouveau && <input name="nom" placeholder={t.nom} value={form.nom} onChange={champ} />}
      <input name="telephone" placeholder={t.tel} value={form.telephone} onChange={champ} />
      <input name="mot_de_passe" type="password" placeholder={t.mdp} value={form.mot_de_passe} onChange={champ} />
      {nouveau && <label>
        <input type="checkbox" checked={infirmier} onChange={e => setInfirmier(e.target.checked)} /> {t.inf}
      </label>}
      <button onClick={envoyer}>{nouveau ? t.inscription : t.connexion}</button>
      <p>{message}</p>
      <button onClick={() => { setNouveau(!nouveau); setMessage('') }}>{nouveau ? t.connexion : t.inscription}</button>
    </section>
  )
}