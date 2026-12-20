// Breakaway regions: places that ran themselves while their statehood was disputed or
// unrecognised, without a war being fought over them at the time: autonomous regions, frozen
// conflicts, territory under a UN mission. They are drawn as part of the country they broke from,
// in its colour a shade darker, with a dotted outline, an italic name and no flag, so the map
// doesn't present them as sovereign states.
//
// Sides of a civil war or a war of secession are not listed: Republika Srpska and the Serbian
// Krajina, Chechnya (Ichkeria), Biafra, Katanga, Tamil Eelam, the Donbas republics, the rebel-held
// zones of Syria, Libya, Yemen, Somalia, Mali and Ivory Coast. They are drawn as territories of
// their own, in their own colours, like the two sides of the Russian or Spanish civil wars.
//
// [breakaway's name, the country it is shown inside]: both are patterns matched against territory
// names, since those change over the years ('Republic of Moldova' → 'Moldova'). A breakaway whose
// country isn't on the map that month is drawn like any other territory.
const BREAKAWAYS = [
  // Kosovo while the UN ran it (1999–2008); independent Kosovo is drawn as a country.
  [/^Kosovo \(UN administration\)$/, /^Serbia$|^Serbia and Montenegro$|^Federal Republic of Yugoslavia$/],
  [/^Somaliland$/, /^Somalia$/],
  // Frozen conflicts: drawn from the ceasefire on.
  [/^Transnistria$|^Gagauzia$/, /Moldova$/],
  [/^Abkhazia$|^South Ossetia$/, /^Georgia$/],
  [/^Republic of Artsakh$/, /Azerbaijan$/],
  [/Northern Cyprus$|^Turkish Federated State of Cyprus$/, /Cyprus$/],
  // Autonomous regions.
  [/^Iraqi Kurdistan$/, /^Iraq$|^Iraqi Republic$/],
  [/^Azerbaijan People's Government$|^Republic of Mahabad$/, /^Pahlavi Dynasty$/], // Soviet-backed, 1945–46
]

// For each name in the list: the index of the country it is shown inside, or -1.
// neighbours[i] lists the territories bordering territory i: where several countries match (the
// Islamic State's two halves), each part goes to the one it borders.
export function parentsOf(names, neighbours) {
  return names.map((name, i) => {
    const rule = BREAKAWAYS.find(([re]) => re.test(name))
    if (!rule) return -1
    const matches = names.map((n, j) => j).filter((j) => j !== i && rule[1].test(names[j]) && !BREAKAWAYS.some(([re]) => re.test(names[j])))
    return matches.find((j) => (neighbours[i] || []).includes(j)) ?? matches[0] ?? -1
  })
}

// A colour a shade darker.
export const shade = (hex, by = 0.9) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')
