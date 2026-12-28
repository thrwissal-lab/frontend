import Charge from './Charge'

export default function Rapport({ lang, liste }) {
  const fr = lang === 'fr'
  const compte = (...s) => liste.filter(r => s.includes(r.statut)).length
  const taux = n => liste.length ? Math.round(100 * n / liste.length) + ' %' : '0 %'
  const lignes = [
    [fr ? 'En attente ou confirmés' : 'في الانتظار أو مؤكدة', compte('en_attente', 'confirme')],
    [fr ? 'En cours' : 'جارية', compte('en_cours')],
    [fr ? 'Réalisés' : 'منجزة', compte('termine')],
    [fr ? 'Absents' : 'غياب', compte('absent')]
  ]

  return <>
    <h2>{fr ? 'Rapport des rendez-vous' : 'تقرير المواعيد'}</h2>
    <p>Centre de santé Essalam, Oujda | {new Date().toLocaleDateString('fr-FR')}</p>
    <p>{fr ? 'Total' : 'المجموع'} : {liste.length}</p>
    <div className="table">
      <table>
        <tbody>{lignes.map(([nom, n]) =>
          <tr key={nom}><td>{nom}</td><td>{n}</td><td>{taux(n)}</td></tr>)}</tbody>
      </table>
    </div>
    <Charge lang={lang} liste={liste} />
    <button className="sans-print" onClick={() => window.print()}>
      {fr ? 'Imprimer / PDF' : 'طباعة / PDF'}
    </button>
  </>
}