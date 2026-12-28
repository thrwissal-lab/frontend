import { useEffect, useState } from 'react'

export default function Demandes({ lang, api, onChange }) {
  const [liste, setListe] = useState([])
  const [message, setMessage] = useState('')
  const fr = lang === 'fr'
  const charger = () => api('/api/chef/demandes').then(setListe).catch(e => setMessage(e.message))
  useEffect(() => { charger() }, [])

  async function decider(id, accepter) {
    setMessage('')
    try {
      await api('/api/chef/demandes/' + id, 'POST', { accepter })
      charger()
      onChange()
    } catch (e) { setMessage(e.message) }
  }

  return <>
    <h3>{fr ? 'Demandes des infirmiers' : 'طلبات الممرضين'} ({liste.length})</h3>
    <p>{message}</p>
    <ul>{liste.map(d => <li key={d.id}>
      {d.nom} | {d.telephone}{' '}
      <button onClick={() => decider(d.id, true)}>{fr ? 'Accepter' : 'قبول'}</button>
      <button onClick={() => decider(d.id, false)}>{fr ? 'Refuser' : 'رفض'}</button>
    </li>)}</ul>
  </>
}