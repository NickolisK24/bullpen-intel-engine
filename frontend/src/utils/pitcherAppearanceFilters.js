// Catalog groups are already qualified by PP-02 for the active competition and scope.
export function appearanceFilterOptions(catalog, season, club) {
  const groups = catalog.groups
  const qualified = groups.filter(row => row.qualified > 0)
  const matchesClub = row => !club || String(row.team_id) === club
  const matchesSeason = row => !season || String(row.season) === season
  const seasons = [...new Set(qualified.filter(matchesClub).map(row => row.season))]
    .sort((a, b) => b - a).map(year => {
      const rows = groups.filter(row => row.season === year)
      const status = rows.some(row => row.partial) ? 'partial' : catalog.season_coverage[year]
      const last = qualified.filter(row => row.season === year).map(row => row.last_date).sort().at(-1)
      const coverage = status === 'complete' ? `Complete through ${last}`
        : status === 'partial' ? 'Partial coverage' : 'Completeness unverified'
      return { year, coverage }
    })
  const clubs = Object.fromEntries(qualified.filter(row => row.team_id != null && matchesSeason(row))
    .map(row => [row.team_id, catalog.clubs[row.team_id]]))
  const selection = qualified.filter(row => matchesClub(row) && matchesSeason(row))
  return { seasons, clubs, first: selection.map(row => row.first_date).sort()[0],
    last: selection.map(row => row.last_date).sort().at(-1) }
}
