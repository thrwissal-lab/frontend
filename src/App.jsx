import { useEffect, useState } from 'react'
import Auth from './Auth'
import Patient from './Patient'
import Staff from './Staff'

const textes = {
  fr: { centre: 'Centre de santé Essalam', titre: 'Bienvenue au Centre de santé Essalam',
    intro: 'Prenez rendez-vous en ligne, facilement.', prendre: 'Prendre un rendez-vous', services: 'Nos services',
    accueil: 'Accueil', espace: 'Se connecter', horaires: 'Lundi au vendredi, de 8h00 à 16h00',
    adresse: 'Avenue Al Massira, Oujda', autre: 'العربية', sortir: 'Déconnexion' },
  ar: { centre: 'المركز الصحي السلام', titre: 'مرحبا بكم في المركز الصحي السلام',
    intro: 'احجز موعدك عبر الأنترنت بسهولة.', prendre: 'حجز موعد', services: 'خدماتنا',
    accueil: 'الرئيسية', espace: 'تسجيل الدخول', horaires: 'من الإثنين إلى الجمعة، من 8:00 إلى 16:00',
    adresse: 'شارع المسيرة، وجدة', autre: 'Français', sortir: 'خروج' }
}

export default function App() {
  const [lang, setLang] = useState('fr')
  const [page, setPage] = useState('accueil')
  const [services, setServices] = useState([])
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'))
  const t = textes[lang]

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then(setServices).catch(console.error)
  }, [user?.token])

  function connecter(u) {
    if (u) sessionStorage.setItem('user', JSON.stringify(u))
    else sessionStorage.removeItem('user')
    setUser(u)
    setPage('accueil')
  }
  const renommer = nom => connecter({ ...user, nom })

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
        <div className="marque">
          <img src="/logo.png" alt="Ministère de la Santé et de la Protection Sociale" />
          <strong>{t.centre}</strong>
        </div>
        <span>
          {!user && <>
            <button onClick={() => setPage('accueil')}>{t.accueil}</button>
            <button onClick={() => setPage('connexion')}>{t.espace}</button>
          </>}
          {user && <button onClick={() => connecter(null)}>{t.sortir}</button>}
          <button onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}>{t.autre}</button>
        </span>
      </header>
      {!user && page === 'accueil' && <>
        <section className="hero">
          <div>
            <h1>{t.titre}</h1>
            <p>{t.intro}</p>
            <button className="grand" onClick={() => setPage('connexion')}>{t.prendre}</button>
          </div>
          <img src="/centre.jpg" alt="" />
        </section>
        <section>
          <h2>{t.services}</h2>
          <ul className="services">
            {services.map(s => <li key={s.id}>{lang === 'ar' ? s.nom_ar : s.nom_fr}</li>)}
          </ul>
        </section>
        <section className="infos">
          <span>📍 {t.adresse}</span>
          <span>🕒 {t.horaires}</span>
        </section>
      </>}
      {!user && page === 'connexion' && <Auth lang={lang} onLogin={connecter} />}
      {user?.role === 'patient' && <Patient lang={lang} user={user} services={services} api={api} onName={renommer} />}
      {user && user.role !== 'patient' && <Staff lang={lang} user={user} api={api} onName={renommer} />}
      {/* <footer>{t.horaires}</footer> */}
    </div>
  )
}