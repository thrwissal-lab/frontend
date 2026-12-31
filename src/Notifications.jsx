import { useEffect, useState } from 'react'

export default function Notifications({ lang, api, chef, liste, vue, aller }) {
  const fr = lang === 'fr'
  const [demandes, setDemandes] = useState(0)

  useEffect(() => {
    if (chef) api('/api/chef/demandes').then(d => setDemandes(d.length)).catch(console.error)
  }, [vue])

  const attente = liste.filter(r => r.statut === (chef ? 'en_attente' : 'confirme')).length

  return (
    <div className="notifs">
      <span>🔔</span>
      <button className="secondaire" onClick={() => aller('rdv')}>
        {chef ? (fr ? 'À attribuer' : 'في انتظار التعيين') : (fr ? 'À venir' : 'القادمة')} : {attente}
      </button>
      {chef && <button className="secondaire" onClick={() => aller('demandes')}>
        {fr ? 'Demandes infirmiers' : 'طلبات الممرضين'} : {demandes}
      </button>}
    </div>
  )
}