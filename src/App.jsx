import { useEffect, useState } from 'react'
import Auth from './Auth'
import Patient from './Patient'
import Staff from './Staff'

const textes = {
  fr: { centre: 'Centre de santé Essalam', titre: 'Prenez rendez-vous en ligne',
    intro: 'Choisissez un service, une date et une heure.', services: 'Nos services',
    horaires: 'Lundi au vendredi, de 8h00 à 16h00', autre: 'العربية', sortir: 'Déconnexion' },
  ar: { centre: 'المركز الصحي السلام', titre: 'احجز موعدك عبر الأنترنت',
    intro: 'اختر الخدمة والتاريخ والساعة.', services: 'خدماتنا',
    horaires: 'من الإثنين إلى الجمعة، من 8:00 إلى 16:00', autre: 'Français', sortir: 'خروج' }
}

export default function App() {
  const [lang, setLang] = useState('fr')
  const [services, setServices] = useState([])
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'))
  const t = textes[lang]

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then(setServices).catch(console.error)
  }, [])

  function connecter(u) {
    if (u) sessionStorage.setItem('user', JSON.stringify(u))
    else sessionStorage.removeItem('user')
    setUser(u)
  }

  async function api(url, method = 'GET', body) {
    const r = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + user.token },
      body: body && JSON.stringify(body)
    })
    const data = await r.json()
    if (r.status === 401) connecter(null)
    if (!r.ok) throw new Error(data.error)
    return data
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <header>
        <strong>{t.centre}</strong>
        <span>
          <button onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}>{t.autre}</button>{' '}
          {user && <button onClick={() => connecter(null)}>{t.sortir}</button>}
        </span>
      </header>
      {!user && <>
        <section className="hero">
          <div><h1>{t.titre}</h1><p>{t.intro}</p></div>
          <img src="/centre.jpg" alt="" />
        </section>
        <section>
          <h2>{t.services}</h2>
          <ul>{services.map(s => <li key={s.id}>{lang === 'ar' ? s.nom_ar : s.nom_fr}</li>)}</ul>
        </section>
        <Auth lang={lang} onLogin={connecter} />
      </>}
      {user?.role === 'patient' && <Patient lang={lang} user={user} services={services} api={api} />}
      {user && user.role !== 'patient' && <Staff lang={lang} user={user} api={api} />}
      <footer>{t.horaires}</footer>
    </div>
  )
}