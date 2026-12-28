function Tableau({ titre, lignes, fr }) {
  const groupes = {}
  for (const [nom, statut] of lignes) {
    const g = (groupes[nom] ||= { total: 0, termine: 0, absent: 0 })
    g.total++
    if (statut in g) g[statut]++
  }
  return (
    <div className="table">
      <table>
        <thead><tr>
          <th>{titre}</th><th>{fr ? 'Total' : 'المجموع'}</th>
          <th>{fr ? 'Réalisés' : 'المنجزة'}</th><th>{fr ? 'Absents' : 'الغياب'}</th>
        </tr></thead>
        <tbody>{Object.entries(groupes).map(([nom, g]) =>
          <tr key={nom}><td>{nom}</td><td>{g.total}</td><td>{g.termine}</td><td>{g.absent}</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

export default function Charge({ lang, liste }) {
  const fr = lang === 'fr'
  return <>
    <h3>{fr ? 'Charge de travail' : 'عبء العمل'}</h3>
    <Tableau fr={fr} titre={fr ? 'Infirmier' : 'الممرض'}
      lignes={liste.map(r => [r.infirmier || (fr ? 'Non attribué' : 'غير معين'), r.statut])} />
    <Tableau fr={fr} titre={fr ? 'Service' : 'الخدمة'}
      lignes={liste.map(r => [fr ? r.nom_fr : r.nom_ar, r.statut])} />
  </>
}