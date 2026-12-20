// World War II in Europe and North Africa, in scripts/history-fixes.mjs format: [name, from, to, action].
//
// Applied after the border changes are dated to the month, like civil-wars.mjs, so every date here
// is exact. The source has one shape per state per year, drawn as the year ended: its 1940 Germany
// already reaches from Norway to the Pyrenees, and it has no shapes at all for some of the war's
// phases (Vichy France after 1942, the two Italies of 1943–45). scripts/history-fixes/months.mjs
// starts the 1940 rows with the fall of France and the 1941 rows with the Balkan campaign; this
// file draws what lies between, one fixed shape per phase.

// Metropolitan France without Corsica, and Corsica.
const FRANCE = [[-5.5, 41.3], [8.3, 41.3], [8.3, 51.5], [-5.5, 51.5]]
const CORSICA = [[8.45, 41.3], [9.7, 41.3], [9.7, 43.1], [8.45, 43.1]]
const FRANCE_AND_CORSICA = [[-5.5, 41.3], [9.7, 41.3], [9.7, 51.5], [-5.5, 51.5]]
// Libya (Tripolitania, Cyrenaica and the Fezzan).
const LIBYA = [[9.3, 33.3], [25, 33.3], [25, 19.5], [9.3, 19.5]]
// Libya's land border with Tunisia, for cutting Germany out of Libya without touching Tunisia.
const LIBYA_NOT_TUNISIA = [[11.55, 33.3], [25, 33.3], [25, 19.5], [9.3, 19.5], [9.3, 30.2], [10.2, 30.9], [10.0, 31.6], [11.55, 32.6]]
// Western New Guinea (Dutch New Guinea), to the border with Papua at 141°E.
const WEST_NEW_GUINEA = [[130.5, 0], [141.02, 0], [141.02, -9.2], [130.5, -9.2]]

// Czecho-Slovakia after Munich (October 1938 – March 1939): Bohemia and Moravia without the
// Sudetenland, Slovakia without the south (First Vienna Award) and Carpatho-Ukraine. Rough outline,
// kept inside the 1937 borders (so its northern edge can run past them).
const CZECHO_SLOVAKIA_1938 = [
  [13.35, 49.45], [13.45, 49.9], [13.85, 50.25], [14.25, 50.45], [14.75, 50.45], [15.15, 50.55], [15.6, 50.45],
  [16.05, 50.3], [16.35, 50.0], [16.75, 49.85], [17.1, 49.7], [17.6, 49.85], [18.25, 49.85], [18.55, 49.5],
  [19.0, 49.4], [19.3, 49.95], [22.4, 49.95], [23.0, 48.95], [23.6, 48.95],
  [24.7, 48.0], [23.2, 48.1], [22.6, 48.5], [22.2, 48.6], [21.5, 48.7], [20.5, 48.55], [19.5, 48.3], [18.8, 48.2],
  [18.2, 48.15], [17.7, 48.2], [17.1, 48.05], [17.0, 48.75], [16.5, 48.95], [16.0, 49.05], [15.5, 49.05],
  [15.0, 48.95], [14.5, 48.95], [14.0, 49.05], [13.6, 49.2],
]
// The Slovak Republic (March 1939 – April 1945): Slovakia east of the Morava, after the Vienna Award.
const SLOVAKIA_1939 = [
  [16.8, 48.0], [16.8, 48.6], [17.2, 48.85], [17.7, 48.95], [18.1, 49.15], [18.55, 49.5], [19.0, 49.4], [19.3, 49.95],
  [22.56, 49.95], [22.56, 48.6], [22.2, 48.6], [21.5, 48.7], [20.5, 48.55],
  [19.5, 48.3], [18.8, 48.2], [18.2, 48.15], [17.7, 48.2], [17.1, 48.0],
]

export default [
  // ── Czechoslovakia, 1938–39 ──
  // The source's 1938 Czechoslovakia is already the post-Munich one, and from 1939 it puts all of
  // Bohemia, Moravia and Slovakia in Germany. Whole until the Munich Agreement (30 September 1938),
  // the rump until Germany occupied Prague on 15 March 1939, then Slovakia on its own.
  ['Czechoslovakia', '1938-03', '1938-09', { restore: 1937 }],
  ['Czechoslovakia', '1938-10', '1939-02', { draw: CZECHO_SLOVAKIA_1938, within: ['Czechoslovakia', 1937] }],
  ['Czechoslovakia', '1939-03', '1945-04', { draw: SLOVAKIA_1939, within: ['Czechoslovakia', 1937], as: 'Slovak Republic', wikidata: null }],

  // ── Poland, September 1939 – May 1940 ──
  // Invaded by Germany on 1 September and the Soviet Union on 17 September; Warsaw fell on 28 September.
  ['Nazi Germany', '1939-09', '1940-05', { restore: 1940, within: ['Second Polish Republic', 1939] }],
  ['Union of Soviet Socialist Republics', '1939-09', '1940-05', { restore: 1940, within: ['Second Polish Republic', 1939] }],
  ['Second Polish Republic', '1939-09', '1940-05', { drop: true }],

  // ── The Winter War: Finland cedes Karelia, 12 March 1940 ──
  ['Republic of Finland', '1940-01', '1940-02', { restore: 1939 }],
  ['Union of Soviet Socialist Republics', '1940-03', '1940-05', { restore: 1940, within: ['Republic of Finland', 1939] }],

  // ── France ──
  // After Germany occupied the southern zone (November 1942) Vichy still governed it, until the
  // Liberation (Paris, 25 August 1944). Its shape stays the 1942 one; the source gives all of France
  // to Germany from 1943.
  ['Vichy France', '1943-01', '1944-08', { draw: FRANCE, within: ['Vichy France', 1942] }],
  // Corsica: Italian-occupied from November 1942, freed by the Free French in October 1943.
  ['Free French', '1943-10', '1944-08', { draw: CORSICA }],
  // The Provisional Government in liberated France (the source starts the Fourth Republic in 1945, and
  // until May 1945 draws only scraps of it, leaving Paris German).
  ['French Fourth Republic', '1944-09', '1945-04', { draw: FRANCE_AND_CORSICA, within: ['French Fourth Republic', 1945] }],

  // ── Libya ──
  // An Italian colony until the Allies took Tripoli (January 1943); then under British military
  // administration until independence (December 1951). The source leaves Cyrenaica blank from 1941.
  // The source draws Tripolitania as German in 1942–43: the Afrika Korps fought there, but Libya
  // was Italian until the Allies took it.
  ['Nazi Germany', '1941-01', 1943, { draw: LIBYA_NOT_TUNISIA, eraseFrom: ['Nazi Germany'], sea: true }],
  // Tripoli fell on 23 January 1943 and the Fezzan to the Free French that month; the source keeps
  // Italian Libya for all of 1943.
  ['Italian Africa', 1943, 1943, { drop: true }],
  ['British Africa', '1943-01', '1951-11', { draw: LIBYA, under: true, member: '(British Empire)' }],
  // Iraq stayed a kingdom under British occupation (1941–47); the source makes it a British colony 1943–46.
  ['Kingdom of Iraq', 1943, 1946, { restore: 1942 }],

  // ── Dutch New Guinea, 1943–45 ──
  // Partly occupied by Japan; the source leaves the rest blank. The Dutch held the south (Merauke) throughout.
  ['Dutch East Indies', '1943-01', '1945-12', { draw: WEST_NEW_GUINEA, under: true, member: '(Netherlands)' }],
]
