import { statuts } from './statuts'

export default function Agenda({ lang, liste }) {
  const fr = lang === 'fr'
  const d = new Date()
  const deux = n => String(n).padStart(2, '0')
  const jour = `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`

  const bloc = (titre, lignes) => <div className="table">
    <table>
      <thead><tr><th colSpan="3">{titre}</th></tr></thead>
      <tbody>
        {!lignes.length && <tr><td>{fr ? 'Aucun rendez-vous' : 'لا توجد مواعيد'}</td></tr>}
        {lignes.map(r => <tr key={r.id}>
          <td>{r.date_rdv === jour ? r.heure_rdv : `${r.date_rdv} ${r.heure_rdv}`}</td>
          <td>{r.patient}<br />{fr ? r.nom_fr : r.nom_ar}</td>
          <td><span className={'badge ' + r.statut}>{statuts[lang][r.statut]}</span></td>
        </tr>)}
      </tbody>
    </table>
  </div>

  return <div className="colonnes">
    {bloc(fr ? 'Mon agenda du jour' : 'برنامج اليوم', liste.filter(r => r.date_rdv === jour))}
    {bloc(fr ? 'Prochains rendez-vous' : 'المواعيد القادمة', liste.filter(r => r.date_rdv > jour).slice(0, 5))}
  </div>
}