// Divided Berlin, in scripts/history-fixes.mjs format: [name, from, to, action]. Applied after the
// months, like civil-wars.mjs.
//
// The source keeps Berlin's four occupation sectors as pieces of the United States, the United
// Kingdom, France and the Soviet Union until reunification, drawn over East Germany, and in the
// wrong places. Here they are redrawn for 1945–49; from the founding of the two German states
// (1949) Berlin is West Berlin (the three western sectors, tied to the Federal Republic and drawn
// in its colour) and East Berlin, the capital of the German Democratic Republic.

// West Berlin: the sector boundary, along the Wall from 1961.
const WEST_BERLIN = [
  [13.29, 52.675], [13.31, 52.665], [13.33, 52.64], [13.35, 52.61], [13.37, 52.58], [13.398, 52.555], [13.405, 52.54],
  [13.39, 52.535], [13.372, 52.524], [13.377, 52.516], [13.376, 52.509], [13.39, 52.507], [13.41, 52.506], [13.445, 52.502],
  [13.45, 52.47], [13.48, 52.44], [13.5, 52.4], [13.42, 52.37], [13.37, 52.37], [13.3, 52.41], [13.25, 52.415], [13.2, 52.4],
  [13.14, 52.39], [13.09, 52.413], [13.12, 52.44], [13.11, 52.47], [13.11, 52.55], [13.13, 52.59], [13.2, 52.63], [13.25, 52.66],
]
// Around Berlin: to fill what the sectors leave once they are gone.
const AROUND_BERLIN = [[12.9, 52.25], [13.9, 52.25], [13.9, 52.8], [12.9, 52.8]]
const BERLIN_BOX = [12.9, 52.25, 13.9, 52.8]
// Inside West Berlin: the British sector (Spandau, Charlottenburg, Wilmersdorf, Tiergarten) and the
// French sector (Reinickendorf, Wedding), carved out of the American one, which is the rest.
const BRITISH_SECTOR = [
  [13.05, 52.46], [13.05, 52.62], [13.22, 52.62], [13.22, 52.56], [13.28, 52.555], [13.34, 52.53], [13.375, 52.522], [13.375, 52.505],
  [13.33, 52.5], [13.3, 52.47], [13.2, 52.44],
]
const FRENCH_SECTOR = [[13.22, 52.56], [13.25, 52.68], [13.42, 52.68], [13.4, 52.535], [13.34, 52.53], [13.28, 52.555]]

export default [
  // 1945–49: the source's sectors are drawn in the wrong places (the French one over the city
  // centre). The Red Army held all of Berlin until the Western Allies moved in, in July 1945.
  ['Union of Soviet Socialist Republics', '1945-05', '1949-09', { draw: AROUND_BERLIN, wikidata: 'Q15180', member: '' }],
  ['United States of America', '1945-07', '1949-09', { draw: WEST_BERLIN, wikidata: 'Q30', member: '' }],
  ['United Kingdom', '1945-07', '1949-09', { draw: BRITISH_SECTOR, wikidata: 'Q23666', member: '(British Empire)' }],
  ['French Fourth Republic', '1945-08', '1949-09', { draw: FRENCH_SECTOR, wikidata: null, member: '(French Fourth Republic)' }], // the French sector, from August 1945
  // The occupiers' sectors, from the founding of the two German states (FRG May, GDR October 1949).
  ...['United States of America', 'United Kingdom', 'French Fourth Republic', 'French Fifth Republic', 'Union of Soviet Socialist Republics']
    .map((name) => [name, '1949-10', '1990-12', { parts: BERLIN_BOX, drop: true }]),
  ['West Berlin', '1949-10', '1990-09', { draw: WEST_BERLIN, member: '(Federal Republic of Germany)', wikidata: null }],
  ['German Democratic Republic', '1949-10', '1990-09', { draw: AROUND_BERLIN, under: true }], // East Berlin
  ['Federal Republic of Germany', '1990-10', '1990-12', { draw: AROUND_BERLIN, under: true }], // reunified Berlin
]
