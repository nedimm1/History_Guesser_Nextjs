// Land the source leaves without an owner in the 20th century, in scripts/history-fixes.mjs format:
// [name, from, to, action]. Applied last (after the months, civil-wars.mjs and world-war-2.mjs), and
// almost all `under: true`: they only fill land nobody else holds, so they never move a border the
// source does draw.

// Western Sahara, as in modern.mjs (which draws it from 2000).
const WESTERN_SAHARA = [[-17.5, 27.667], [-8.667, 27.667], [-8.667, 20.5], [-17.5, 20.5]]
// The Sinai peninsula.
const SINAI = [[32.3, 31.3], [34.9, 31.3], [34.9, 27.7], [32.3, 27.7]]
// South Vietnam, south of the 17th parallel.
const SOUTH_VIETNAM = [[104, 8], [110, 8], [110, 17.2], [104, 17.2]]

export default [
  // ── China ──
  // 1917–1928: the source only draws the part of China held by the Kuomintang. The rest, warlord
  // provinces under the Beijing government (Manchuria under Zhang Zuolin, Yunnan, Guangxi, Sichuan),
  // stayed the Republic of China.
  ['Republic of China', 1917, 1928, { restore: 1915, under: true }],
  // September 1945 – 1946: after Japan's surrender the source leaves North China blank, where the
  // Communists held the countryside and the Nationalists the cities and railways.
  ['Republic of China', '1945-09', 1946, { restore: 1947, under: true }],

  // Outer Mongolia, 1920–21: left out by the source. Chinese troops occupied it from late 1919
  // until Ungern-Sternberg took Urga (February 1921) and restored the Bogd Khan.
  ['Great Mongol State', 1920, '1921-02', { restore: 1919, as: 'Republic of China', under: true, wikidata: null }],
  ['Great Mongol State', '1921-03', 1921, { restore: 1922, under: true }],

  // ── Transjordan and the Syrian desert, 1920–21: British mandate (Emirate of Transjordan, April 1921) ──
  ['British Africa', 1920, '1922-01', { restore: 1922, under: true }],
  // Sinai, December 1914 – 1916: British-held Egypt's, though the Ottomans crossed it to attack the Suez Canal.
  ['British Africa', '1914-12', 1916, { draw: SINAI, under: true, member: '(British Empire)' }],

  // ── Canada, 1900–1910: the Northwest Territories and northern Quebec ──
  ['British Colonial Empire', 1900, 1910, { restore: 1911, under: true }],

  // ── Africa, early 1900s: the Sahara claimed by France, and Ethiopia's south-west ──
  ['French Africa', 1900, 1904, { restore: 1905, under: true }],
  ['Ethiopian Empire', 1900, 1909, { restore: 1910, under: true }],

  // ── Celebes (Sulawesi), 1900–1907: Dutch ──
  ['Dutch East Indies', 1900, 1907, { restore: 1910, under: true }],

  // ── South Vietnam, 1967–1972: the source leaves the centre blank ──
  ['Republic of Vietnam', 1967, 1972, { draw: SOUTH_VIETNAM, under: true }],

  // ── El Salvador, 1979–1991: missing during the civil war ──
  ['Republic of El Salvador', 1979, 1991, { restore: 1978 }],

  // ── Western Sahara, from Spain's withdrawal (February 1976) ──
  ['Western Sahara', '1976-02', 1999, { draw: WESTERN_SAHARA, under: true, wikidata: 'Q6250', member: '' }],

  // ── Smaller holes (3,000–9,000 km²) in the source's shapes ──
  ['Kingdom of Egypt', 1922, 1946, { draw: [[31.9, 29.8], [32.7, 29.8], [32.7, 31.4], [31.9, 31.4]], under: true }], // the Suez Canal's west bank
  ['Nazi Germany', '1944-01', '1944-06', { draw: [[-2, 48.6], [1.5, 48.6], [1.5, 49.8], [-2, 49.8]], under: true }], // Lower Normandy and the Cotentin, until D-Day
  ['French Fourth Republic', '1944-07', '1945-01', { draw: [[-2, 48.6], [1.5, 48.6], [1.5, 49.8], [-2, 49.8]], under: true }],
  ['Nazi Germany', '1944-08', '1944-09', { draw: [[22.5, 39.9], [24.5, 39.9], [24.5, 40.9], [22.5, 40.9]], under: true }], // Chalkidiki, until the Germans left Greece (October 1944)
  ['French Fourth Republic', '1945-01', '1945-01', { draw: [[8.45, 41.3], [9.7, 41.3], [9.7, 43.1], [8.45, 43.1]], under: true }], // Corsica
  ['Kingdom of Greece', 1946, 1948, { restore: 1949, under: true }], // Thessaly and Epirus, left out during the civil war
]
