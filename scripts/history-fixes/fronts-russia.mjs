// The Russian Civil War month by month, May 1918 – November 1920, in scripts/history-fixes.mjs
// format: [name, from, to, action]. Applied last (after civil-wars.mjs and the other late fixes),
// so every date is exact and nothing redraws it afterwards.
//
// Covers European Russia, the Urals, Siberia and the Far East as far as the Whites held them: the
// Don and the Kuban (1918), the Czechoslovak Legion and Komuch on the Volga (summer 1918), Kolchak's
// Russian State (November 1918 – January 1920), the North (Arkhangelsk and Murmansk, until
// February–March 1920), Yudenich before Petrograd (1919), Denikin's South Russia (1919 – March 1920),
// Ataman Semyonov at Chita (until October 1920) and Wrangel in Crimea and northern Taurida (April –
// November 1920). Ukraine, Belarus, the Baltic states, Poland, Finland and Transcaucasia keep what
// the earlier fixes draw, except where the Whites took land from the Ukrainian People's Republic.
//
// How: every White row of these months is first made Soviet Russia again (the earlier fixes'
// phases), so Russia is one Soviet shape; then each White-held area of a month is erased from it
// and filled (only where nobody else holds land) as the White territory. A month without a White
// area there falls back to Soviet Russia by itself.
//
// Front lines at the end of each month, from the campaign articles on Wikipedia (Czechoslovak
// Legion, Komuch, Eastern Front of the Russian Civil War, Spring Offensive of the Russian Army,
// Ufa / Zlatoust / Yekaterinburg / Chelyabinsk / Tobol / Omsk operations, North Russia
// intervention, Yudenich's Petrograd offensives, Armed Forces of South Russia, Moscow campaign of
// 1919, Orel–Kursk operation, North Caucasus operation (1920), Northern Taurida operation, Kakhovka
// bridgehead, Ulagay's landing, Perekop–Chongar operation) and their maps, to roughly 50–100 km.

// ── Shared pieces ──
const RUSSIA = ['Russian Empire', 1913] // every White area is cut to the Empire's land
const SOVIET = { as: 'Soviet Russia', wikidata: 'Q2184', member: '' }
const UKRAINE = "Ukrainian People's Republic"
// One White-held area in months from–to: erased from the Soviet side (and from `erase`), then
// filled where nobody else holds land (so Finland, Estonia, Georgia… keep their borders).
const held = (as, from, to, outline, erase = []) => [
  ['Soviet Russia', from, to, { draw: outline, sea: true, eraseFrom: ['Soviet Russia', ...erase] }],
  [as, from, to, { draw: outline, within: RUSSIA, sea: true, under: true, as, wikidata: null, member: '' }],
]

// ── The East: the Volga, the Urals and Siberia ──
// The southern edge of the White east in the Kazakh steppe, from the Caspian (Ural Cossacks, Gurev)
// past Orenburg and Orsk (Aktyubinsk stayed Soviet, with Turkestan) to the Chinese border; the
// Turkestan Republic south of it was Soviet throughout.
const STEPPE = [
  [50.8, 46.9], [53.2, 46.6], [55.5, 48.0], [56.4, 49.8], [57.0, 50.6], [58.0, 50.85], [59.5, 49.5], [62, 48.5], [66, 47.8],
  [70, 47.3], [74, 46.6], [77, 46.2], [79, 45.4], [80.5, 44.9], [82.5, 45.2], [84, 44], [90, 40],
]
const PACIFIC = [[179.9, 40], [179.9, 80]]
// Everything east of a front (listed north to south, ending on the steppe edge), to `edge`.
const east = (front, edge = PACIFIC) => [[front[0][0], 80], ...front, ...STEPPE.filter(([x]) => x > front.at(-1)[0]), ...edge]
// The Volga and Ural Cossack end of a front: down the Ural Host's border to the Caspian.
const URAL_HOST = [[50.0, 50.5], [50.0, 48.5], [50.8, 46.9]]
const EAST_FRONTS = {
  // June 1918: the Legion holds the railway from Chelyabinsk and Zlatoust to Krasnoyarsk (Omsk 7 June, Krasnoyarsk 18 June).
  '1918-06': [[66, 72], [63.5, 66], [61, 62], [61.2, 58.5], [61.6, 57.3], [60.6, 56.4], [59.3, 55.7], [59.0, 55.0], [59.3, 54.0], [59.5, 52.6], [59.0, 51.3], [59.5, 49.5]],
  // July: Ufa (5 July), Simbirsk (22 July), Yekaterinburg (25 July), Orenburg and Irkutsk join up with Samara.
  '1918-07': [
    [66, 72], [63.5, 66], [61, 62], [61.0, 58.3], [60.9, 57.3], [60.0, 57.1], [58.6, 56.8], [57.5, 56.2], [56.4, 55.5], [55.6, 55.1], [54.5, 55.0],
    [53.4, 54.9], [52.3, 54.8], [51.0, 54.6], [49.8, 54.6], [48.9, 54.6], [48.0, 54.4], [47.9, 53.8], [47.9, 53.2], [47.8, 52.6], [48.3, 52.3],
    [49.0, 52.1], [49.9, 51.8], ...URAL_HOST,
  ],
  // August: Kazan (7 August) and the Izhevsk–Votkinsk rising, the furthest the Whites came on the Volga.
  '1918-08': [
    [66, 72], [63.5, 66], [61, 62], [60.7, 58.7], [60.3, 57.8], [59.3, 57.4], [58.3, 57.2], [57.2, 56.9], [56.0, 57.0], [55.2, 57.5], [54.2, 57.6],
    [53.0, 57.4], [52.5, 56.8], [52.1, 56.1], [51.0, 56.0], [49.9, 56.2], [49.3, 56.0], [48.85, 55.85], [48.75, 55.5], [48.6, 55.0], [48.1, 54.5],
    [47.9, 53.8], [47.9, 53.2], [47.6, 52.6], [47.1, 52.0], [48.0, 51.7], [49.0, 51.75], [49.9, 51.7], ...URAL_HOST,
  ],
  // September: the Reds retake Kazan (10 September) and Simbirsk (12 September); the Whites take Nizhny Tagil.
  '1918-09': [
    [66, 72], [63.5, 66], [61, 62], [60.4, 58.9], [59.8, 58.2], [59.0, 57.6], [58.2, 57.3], [57.2, 56.9], [56.0, 57.0], [55.2, 57.5], [54.2, 57.6],
    [53.0, 57.4], [52.5, 56.8], [52.1, 56.1], [51.2, 55.6], [50.4, 55.2], [49.7, 54.7], [49.3, 54.2], [48.9, 53.7], [48.2, 53.4], [48.1, 53.0],
    [48.6, 52.6], [49.4, 52.2], [49.9, 51.8], ...URAL_HOST,
  ],
  // October: Syzran (3 October), Samara (8 October) and Bugulma lost; the Volga is Soviet again.
  '1918-10': [
    [66, 72], [63.5, 66], [60.5, 61], [59.4, 59.5], [59.2, 58.5], [58.5, 57.8], [57.6, 57.5], [57.0, 57.0], [56.0, 57.0], [55.2, 57.5], [54.2, 57.6],
    [53.0, 57.4], [52.6, 56.8], [52.7, 56.0], [53.2, 55.4], [53.3, 54.7], [53.0, 54.1], [52.7, 53.4], [52.0, 52.9], [51.2, 52.4], [50.3, 51.9],
    [49.9, 51.7], ...URAL_HOST,
  ],
  // November: Izhevsk (7 November) and Votkinsk fall; Kolchak Supreme Ruler at Omsk (18 November).
  '1918-11': [
    [66, 72], [63.5, 66], [60.0, 61.0], [58.8, 60.0], [58.4, 58.8], [57.7, 58.0], [57.3, 57.3], [56.2, 57.0], [55.5, 56.6], [54.6, 56.2], [54.0, 55.6],
    [53.6, 55.0], [53.4, 54.4], [53.0, 53.7], [52.6, 53.1], [52.0, 52.6], [51.2, 52.3], [50.3, 51.9], [49.9, 51.7], ...URAL_HOST,
  ],
  // December: Kungur and Perm taken (21–24 December); Ufa lost (31 December).
  '1918-12': [
    [66, 72], [63.5, 66], [59.5, 62.5], [57.0, 61.5], [56.4, 60.5], [56.0, 59.0], [55.7, 58.1], [55.4, 57.7], [55.6, 57.2], [56.0, 56.5], [56.6, 55.8],
    [56.4, 55.0], [56.2, 54.5], [56.0, 54.0], [55.4, 53.5], [54.4, 53.1], [53.5, 53.1], [52.3, 53.0], [51.5, 52.6], [51.0, 52.3], [50.3, 51.9],
    [49.9, 51.7], ...URAL_HOST,
  ],
  // January–February 1919: Orenburg (22 January), Uralsk (24 January) and Sterlitamak lost.
  '1919-01': [
    [66, 72], [63.5, 66], [59.5, 62.5], [57.0, 61.5], [56.4, 60.5], [55.8, 59.0], [55.4, 58.0], [55.2, 57.6], [55.6, 57.0], [56.2, 56.3], [56.6, 55.8],
    [56.4, 55.0], [56.4, 54.0], [56.6, 53.0], [56.4, 52.2], [55.8, 51.6], [54.8, 51.3], [53.5, 51.1], [52.3, 51.0], [51.2, 50.9], [50.3, 50.7],
    [50.0, 50.3], [50.0, 48.5], [50.8, 46.9],
  ],
  // March: Kolchak's spring offensive, Ufa retaken (13 March).
  '1919-03': [
    [66, 72], [63.5, 66], [59.5, 62.5], [56.5, 61.5], [55.5, 60.5], [54.9, 59.0], [54.5, 58.0], [54.2, 57.3], [54.4, 56.6], [54.4, 56.0], [54.3, 55.3],
    [54.0, 54.6], [54.4, 54.0], [55.1, 53.4], [55.6, 52.6], [56.0, 52.0], [55.8, 51.6], [54.8, 51.3], [53.5, 51.1], [52.3, 51.0], [51.2, 50.9],
    [50.3, 50.7], [50.0, 50.3], [50.0, 48.5], [50.8, 46.9],
  ],
  // April: the high tide, near Glazov, Chistopol, Samara and Buzuluk; Orenburg and Uralsk besieged.
  '1919-04': [
    [66, 72], [63.5, 66], [59.5, 62.5], [56.0, 61.5], [54.5, 60.3], [53.5, 58.8], [52.9, 58.0], [52.4, 57.3], [51.9, 56.5], [51.4, 55.8], [51.0, 55.3],
    [50.8, 54.7], [50.9, 54.0], [51.3, 53.5], [51.9, 53.0], [52.9, 52.6], [54.0, 52.2], [54.8, 52.0], [55.3, 52.1], [55.8, 51.7], [55.3, 51.3],
    [54.5, 51.2], [53.0, 51.0], [51.6, 51.0], [50.6, 50.9], [50.0, 50.6], [50.0, 48.5], [50.8, 46.9],
  ],
  // May: Frunze's counter-offensive retakes Buguruslan, Bugulma, Belebey and Chistopol.
  '1919-05': [
    [66, 72], [63.5, 66], [59.5, 62.5], [56.0, 61.5], [54.5, 60.3], [53.4, 58.8], [52.9, 58.0], [52.6, 57.3], [52.9, 56.6], [53.3, 56.0], [53.6, 55.4],
    [54.1, 54.8], [54.6, 54.3], [54.9, 53.6], [55.4, 52.8], [55.8, 52.1], [56.0, 51.7], [55.3, 51.3], [54.5, 51.2], [53.0, 51.0], [51.6, 51.0],
    [50.6, 50.9], [50.0, 50.6], [50.0, 48.5], [50.8, 46.9],
  ],
  // June: Ufa (9 June), Izhevsk and Votkinsk lost.
  '1919-06': [
    [66, 72], [63.5, 66], [59.5, 62.5], [57.0, 61.5], [56.2, 60.3], [55.9, 59.0], [55.7, 58.2], [56.0, 57.5], [56.8, 56.9], [57.2, 56.2], [56.7, 55.3],
    [56.5, 54.6], [56.5, 53.7], [56.7, 52.8], [56.5, 52.1], [56.2, 51.6], [55.3, 51.3], [54.5, 51.2], [53.0, 51.0], [51.6, 51.0], [50.6, 50.9],
    [50.0, 50.6], [50.0, 48.5], [50.8, 46.9],
  ],
  // July: Perm (1 July), Zlatoust (13 July), Yekaterinburg (14 July), Chelyabinsk (24 July); Uralsk relieved.
  '1919-07': [
    [67, 72], [64, 66], [62, 62], [61.5, 59.5], [61.4, 58.5], [61.3, 57.5], [61.6, 56.8], [62.0, 56.0], [61.9, 55.3], [61.8, 54.5], [61.0, 54.0],
    [60.0, 53.3], [59.4, 52.4], [58.5, 51.6], [57.5, 51.2], [56.5, 51.0], [55.2, 50.9], [54.0, 50.8], [52.5, 50.7], [51.4, 50.7], [50.4, 50.6],
    [50.0, 50.3], [50.0, 48.5], [50.8, 46.9],
  ],
  // August: over the Tobol, Tyumen, Kurgan and Tobolsk lost; the Southern Army cut off.
  '1919-08': [
    [70, 73], [69.5, 64], [69.0, 60], [68.8, 58.6], [67.6, 57.6], [66.8, 56.6], [66.4, 55.6], [65.8, 54.6], [64.6, 53.7], [63.8, 53.0], [63.0, 52.0],
    [62.0, 50.5], [61.0, 49.0],
  ],
  // September: Kolchak's Tobol counter-offensive pushes the Reds back to the river.
  '1919-09': [[69, 73], [68.5, 64], [68.0, 60], [67.6, 58.6], [67.0, 57.6], [66.0, 56.8], [65.3, 56.0], [64.9, 55.3], [64.5, 54.6], [63.8, 53.6], [63.3, 52.5], [63.0, 51.0], [62.5, 49.5]],
  // October: Tobolsk (22 October) and Petropavlovsk (30 October) lost.
  '1919-10': [[71, 73], [70.5, 64], [69.6, 60], [68.8, 58.5], [68.4, 57.6], [68.6, 56.4], [68.9, 55.5], [69.6, 54.8], [69.8, 54.0], [69.2, 53.0], [68.5, 52.0], [67.5, 50.5], [66.5, 48.5]],
  // November: Omsk (14 November) and the Ishim steppe lost.
  '1919-11': [[78, 74], [77.5, 65], [77, 60], [76.6, 57], [76.4, 55.6], [76.0, 54.6], [76.0, 53.5], [76.3, 52.5], [75.5, 51.3], [74.5, 49.5], [74, 46.6]],
  // December: Novonikolayevsk (14 December), Tomsk (20 December), Barnaul and Semipalatinsk lost.
  '1919-12': [[87.5, 76], [88, 65], [88.2, 60], [88.3, 57.2], [88.6, 56.2], [88.8, 55.2], [88.6, 54.0], [88.4, 52.8], [88.5, 51.5], [88.0, 50.0], [88.3, 49.0]],
}
// The Ural Cossacks, cut off from Kolchak after August 1919: around Lbishchensk (where Chapayev fell,
// 5 September), then back to Gurev (lost 5 January 1920).
const URAL_COSSACKS_AUG_1919 = [[50.0, 49.9], [51.4, 49.8], [52.5, 49.9], [54.0, 50.3], [55.5, 50.8], [56.4, 50.4], [56.2, 49.4], [55.5, 48.0], [53.2, 46.6], [50.8, 46.9], [50.0, 48.5]]
const URAL_COSSACKS_SEP_1919 = [[50.0, 50.4], [51.3, 50.9], [52.5, 50.7], [54.0, 50.5], [55.0, 50.1], [55.5, 48.0], [53.2, 46.6], [50.8, 46.9], [50.0, 48.5]]
const URAL_COSSACKS_NOV_1919 = [[50.2, 48.8], [51.5, 49.0], [52.8, 48.9], [54.0, 48.6], [55.5, 48.0], [53.2, 46.6], [50.8, 46.9], [50.0, 47.8]]
// June 1918: the Samara pocket (Komuch, 8 June) and the Ural Cossack Host (anti-Soviet since spring).
const SAMARA_JUN_1918 = [[48.3, 53.0], [48.5, 53.6], [49.6, 53.8], [50.8, 54.1], [52.0, 53.9], [52.8, 53.2], [52.6, 52.4], [51.2, 52.2], [49.5, 52.4], [48.4, 52.6]]
const URAL_HOST_1918 = [[49.9, 51.7], [50.8, 51.8], [51.8, 51.9], [53.0, 51.6], [54.5, 51.4], [55.0, 51.0], [55.5, 48.0], [53.2, 46.6], [50.8, 46.9], [50.0, 48.5], [50.0, 50.5]]
// The Far East in 1918: the Legion's coup at Vladivostok (29 June), the Ussuri front (July–August);
// Transbaikal (Chita, 26 August), Khabarovsk (5 September) and the Amur (18 September).
const PRIMORYE_JUN_1918 = [[130.5, 42.3], [130.5, 44.2], [132.8, 44.9], [134.0, 44.5], [135.0, 43.5], [133.5, 42.6]]
const PRIMORYE_JUL_1918 = [[130.5, 42.3], [130.6, 45.0], [132.5, 45.3], [133.5, 45.2], [135.5, 44.5], [136, 43.5], [133.5, 42.6]]
const PRIMORYE_AUG_1918 = [[130.5, 42.3], [130.6, 46.0], [133.0, 46.5], [134.5, 46.5], [137, 45.5], [136, 43.5], [133.5, 42.6]]
// Tannu Uriankhai (Tuva), held with Siberia, isn't in the Empire's 1913 shape: filled from its own.
const TUVA = [[88, 49], [100, 49], [100, 54], [88, 54]]
// January 1920: Kolchak gone; the Whites keep everything east of Lake Baikal…
const BEYOND_BAIKAL = [[106, 40], [106, 80], [179.9, 80], [179.9, 40]]
// …then only Semyonov's Transbaikal (the Amur and the Maritime Province fell in February), and
// from March, after Verkhneudinsk, the "Chita plug", until Chita fell (22 October 1920).
const TRANSBAIKAL_FEB_1920 = [[106, 49], [106, 56], [115, 57.5], [120, 56.5], [122, 54], [121, 52], [120, 49]]
const CHITA_1920 = [[109.5, 49], [109.5, 55], [115, 57.5], [120, 56.5], [122, 54], [121, 52], [120, 49]]
// Annenkov's Semirechye Cossacks (Kopal, Lepsinsk), cut off after Semipalatinsk until March 1920.
const SEMIRECHYE = [[77.5, 46.2], [78.5, 47.0], [80.5, 47.5], [82.5, 47.5], [83.5, 47.0], [82.5, 45.2], [80.5, 44.9], [79, 45.4], [77.0, 46.0]]
// Transcaspia: the Ashkhabad government with British help (July 1918), then Denikin's troops; Ashkhabad
// fell 9 July 1919, Kyzyl-Arvat in October, Krasnovodsk 6 February 1920.
const TRANSCASPIA = [[52.8, 42.0], [56.0, 41.5], [57.5, 40.5], [60.0, 39.5], [62.5, 38.5], [62.5, 37.0], [61.0, 36.6], [59.0, 37.0], [56.5, 38.2], [54.0, 37.3], [53.5, 39.0], [52.5, 40.0]]
const TRANSCASPIA_JUL_1919 = [[52.5, 42.0], [55.0, 41.5], [56.8, 39.5], [56.0, 38.5], [54.0, 37.3], [53.5, 39.0], [52.5, 40.0]]
const KRASNOVODSK = [[52.7, 41.0], [54.8, 40.8], [54.8, 39.5], [53.3, 39.3], [52.8, 40.0]]

// ── The North ──
// Murmansk broke with Moscow (June–July 1918): the Kola peninsula and the Karelian coast to Soroka.
const MURMAN = [[27, 71], [45, 71], [45, 66.1], [37, 66.0], [35.5, 64.3], [34.0, 64.1], [31.5, 64.3], [29.5, 64.8], [28, 66], [27, 69]]
// Arkhangelsk (2 August 1918) to the Onega, the Dvina above Shenkursk (lost 25 January 1919), Pinega
// and Mezen, the Pechora and Novaya Zemlya.
const NORTH_1918 = [
  [27, 71], [30, 78], [62, 78], [62, 69.5], [57, 68.0], [54, 66.5], [51, 65.0], [47, 64.6], [44.8, 64.4], [43.8, 63.5], [44.0, 62.6], [43.2, 61.9],
  [42.4, 62.0], [41.3, 62.6], [40.4, 63.1], [39.2, 63.4], [37.5, 63.4], [36.0, 63.6], [34.4, 63.8], [32.5, 63.9], [30.5, 64.0], [29.5, 64.8], [28, 66], [27, 69],
]
const NORTH_FEB_1919 = [
  [27, 71], [30, 78], [62, 78], [62, 69.5], [57, 68.0], [54, 66.5], [51, 65.0], [47, 64.6], [44.8, 64.4], [43.8, 63.5], [44.0, 62.8], [43.3, 62.7],
  [42.0, 62.8], [41.3, 62.8], [40.4, 63.1], [39.2, 63.4], [37.5, 63.4], [36.0, 63.6], [34.4, 63.8], [32.5, 63.9], [30.5, 64.0], [29.5, 64.8], [28, 66], [27, 69],
]
// May 1919 – January 1920: Medvezhya Gora on Lake Onega (May 1919), the Pechora up to the Urals.
const NORTH_MAY_1919 = [
  [27, 71], [30, 78], [66, 78], [66, 69], [64, 67.5], [60, 65.5], [57, 64.6], [54, 64.3], [51, 64.2], [47, 64.2], [44.8, 64.0], [44.0, 62.8],
  [43.3, 62.7], [42.0, 62.8], [40.6, 62.9], [39.5, 63.1], [38.0, 62.9], [36.5, 62.5], [35.5, 62.4], [34.3, 62.6], [33.0, 62.6], [31.5, 62.8], [30, 63.5],
  [29.5, 64.8], [28, 66], [27, 69],
]

// ── Yudenich's North-Western Army ──
// May–July 1919: Gdov, Yamburg (17 May), Pskov (25 May) and the approaches to Krasnaya Gorka.
const NW_MAY_1919 = [[27.0, 59.8], [28.4, 60.0], [29.2, 59.95], [29.6, 59.4], [29.6, 58.9], [29.2, 58.3], [28.9, 57.8], [28.6, 57.3], [27.8, 57.2], [27.0, 57.8], [27.0, 59.0]]
// August–September: Yamburg (5 August) and Pskov (28 August) lost; Gdov and the land up to the Luga held.
const NW_AUG_1919 = [[27.0, 59.25], [28.5, 59.15], [28.8, 58.7], [28.4, 58.3], [27.0, 58.3], [27.0, 59.0]]
// October: the march on Petrograd: Gatchina (16 October), Tsarskoye Selo, the Pulkovo heights; Luga.
const NW_OCT_1919 = [[27.0, 59.8], [28.4, 60.0], [29.3, 59.95], [29.8, 59.8], [30.3, 59.6], [30.3, 59.3], [29.9, 58.8], [29.4, 58.3], [28.6, 58.1], [27.0, 58.1], [27.0, 59.0]]

// ── The South ──
// 1918: Krasnov's Don Army (Novocherkassk retaken 6 May) and the Volunteer Army's second Kuban
// campaign: Torgovaya (25 June), Tikhoretsk (15 July), Stavropol (21 July), Yekaterinodar (16 August),
// Novorossiysk (26 August), Maikop and Tuapse (September); Stavropol lost 28 October – 15 November.
const DON_MAY_1918 = [[38.9, 47.0], [39.3, 47.7], [40.0, 48.3], [40.8, 48.6], [41.6, 48.2], [42.0, 47.6], [41.6, 47.0], [40.8, 46.6], [39.8, 46.7], [39.2, 46.9]]
const DON_JUN_1918 = [
  [38.3, 47.1], [38.9, 47.9], [39.7, 48.6], [40.1, 49.4], [40.6, 49.9], [41.3, 50.3], [42.2, 50.6], [43.0, 50.2], [43.3, 49.3], [43.0, 48.3], [42.6, 47.5],
  [42.0, 46.5], [41.6, 46.3], [40.8, 46.4], [39.8, 46.6], [38.9, 46.8],
]
const DON_NORTH_1918 = [[38.3, 47.1], [38.9, 47.9], [39.7, 48.6], [40.1, 49.4], [40.6, 49.9], [41.3, 50.5], [42.0, 51.0], [42.9, 50.8], [43.5, 50.0], [43.8, 49.2], [43.9, 48.5], [43.7, 47.8], [43.5, 47.0], [43.2, 46.3]]
const SOUTH_JUL_1918 = [...DON_NORTH_1918, [42.6, 45.5], [42.3, 45.0], [41.8, 44.8], [41.2, 45.2], [40.5, 45.5], [39.8, 45.6], [39.0, 45.9], [38.2, 46.3], [37.8, 46.7]]
const SOUTH_AUG_1918 = [
  ...DON_NORTH_1918, [42.6, 45.5], [42.3, 45.0], [41.9, 44.7], [41.2, 44.85], [40.4, 44.8], [39.7, 44.75], [39.0, 44.5], [38.3, 44.4], [37.5, 44.5],
  [36.64, 45.0], [36.64, 45.5], [37.5, 46.0], [37.8, 46.7],
]
const SOUTH_SEP_1918 = [
  ...DON_NORTH_1918, [42.6, 45.5], [42.3, 45.0], [42.0, 44.5], [41.5, 44.2], [40.8, 44.0], [40.2, 43.9], [39.5, 43.9], [39.1, 43.9], [38.3, 44.2],
  [37.4, 44.4], [36.64, 45.0], [36.64, 45.5], [37.5, 46.0], [37.8, 46.7],
]
const SOUTH_OCT_1918 = [
  ...DON_NORTH_1918, [42.4, 45.8], [41.6, 45.3], [41.5, 44.8], [42.0, 44.5], [41.5, 44.2], [40.8, 44.0], [40.2, 43.9], [39.5, 43.9], [39.1, 43.9],
  [38.3, 44.2], [37.4, 44.4], [36.64, 45.0], [36.64, 45.5], [37.5, 46.0], [37.8, 46.7],
]
// November–December 1918: the Don Army on the Voronezh border and before Tsaritsyn; Stavropol retaken.
const SOUTH_NOV_1918 = [
  [38.3, 47.1], [38.9, 47.9], [39.7, 48.6], [40.1, 49.4], [40.5, 50.0], [41.0, 50.5], [41.6, 51.0], [42.2, 51.3], [43.0, 51.0], [43.6, 50.2], [44.0, 49.3],
  [44.2, 48.8], [44.3, 48.2], [44.0, 47.4], [43.8, 46.9], [43.6, 46.2], [43.4, 45.5], [43.3, 45.0], [42.9, 44.5], [42.4, 44.3], [41.9, 44.0], [41.5, 43.8],
  [40.8, 43.6], [40.2, 43.7], [39.5, 43.85], [39.1, 43.9], [38.3, 44.2], [37.4, 44.4], [36.64, 45.0], [36.64, 45.5], [37.5, 46.0], [37.8, 46.7],
]
// Crimea, to the Perekop isthmus and the Kerch Strait; and the Kerch peninsula behind the Ak-Monai
// line, all the Whites kept when the Reds overran Crimea in April 1919.
const CRIMEA = [[32.2, 44.9], [32.2, 46.05], [33.5, 46.25], [34.2, 46.2], [35.0, 46.1], [35.4, 45.6], [36.64, 45.55], [36.64, 44.8], [34, 44.1]]
const KERCH = [[35.4, 44.8], [35.4, 45.6], [36.64, 45.55], [36.64, 44.8]]
// The Caucasus end of the South: the Kuban and the Black Sea coast to Sochi (taken from Georgia in
// February 1919), the Terek (Pyatigorsk 20 January, Grozny 5 February, Vladikavkaz 10 February 1919)
// and Dagestan (May 1919 – March 1920), around to the Taman peninsula and the Sea of Azov.
const COAST = [[42.0, 42.2], [40.2, 43.0], [38.5, 43.8], [37.0, 44.4], [36.64, 44.8], [36.64, 45.6], [37.0, 46.5]]
const KUBAN_JAN_1919 = [[44.3, 46.6], [44.6, 45.0], [44.6, 43.8], [44.4, 42.7], ...COAST]
const TEREK_1919 = [[44.3, 46.6], [45.5, 45.5], [46.8, 44.6], [47.0, 43.8], [46.5, 43.2], [46.0, 42.4], [44.4, 42.3], ...COAST]
const DAGESTAN = [[47.4, 45.3], [48.0, 44.0], [49.0, 42.5], [49.6, 41.6], [47.0, 41.4], [44.5, 42.0]]
// January 1919: the Donets basin east of Yuzovka and Mariupol; the Don front still on the Voronezh border.
const SOUTH_JAN_1919 = [
  [37.2, 46.9], [37.3, 47.2], [37.5, 47.6], [37.7, 48.0], [38.1, 48.3], [38.9, 48.5], [39.6, 48.8], [40.3, 49.3], [40.9, 49.6], [41.8, 49.9], [42.6, 50.1],
  [43.4, 49.7], [44.0, 49.2], [44.3, 48.7], [44.3, 48.1], [44.1, 47.4], ...KUBAN_JAN_1919,
]
// February: the Don front collapses to the Donets and the Chir.
const SOUTH_FEB_1919 = [
  [37.3, 47.2], [37.5, 47.6], [37.7, 48.0], [38.1, 48.3], [38.9, 48.5], [39.6, 48.6], [40.3, 48.9], [41.0, 49.0], [41.8, 48.9], [42.6, 48.8], [43.4, 48.6],
  [44.2, 48.5], [44.4, 48.0], [44.1, 47.4], ...TEREK_1919, [37.2, 46.9],
]
// March–April: Mariupol lost (29 March), the Reds on the Donets and the Manych.
const SOUTH_MAR_1919 = [
  [37.95, 47.2], [37.8, 47.7], [38.1, 48.2], [38.8, 48.4], [39.6, 48.4], [40.3, 48.2], [41.0, 47.95], [41.8, 47.6], [42.5, 47.3], [43.2, 46.9], [44.0, 46.4],
  [45.5, 45.5], [46.8, 44.6], [47.0, 43.8], [46.5, 43.2], [46.0, 42.4], [44.4, 42.3], ...COAST, [37.9, 46.95],
]
// The Upper Don (Veshenskaya) rising behind the Red lines, 11 March – early June 1919.
const VESHENSKAYA = [[40.6, 49.4], [40.9, 49.95], [41.6, 50.05], [42.1, 49.7], [41.7, 49.25], [41.0, 49.2]]
// May: Denikin's offensive: the Donbas and Millerovo; Wrangel's victory on the Manych; Dagestan.
const SOUTH_MAY_1919 = [
  [37.55, 47.25], [37.5, 47.6], [37.7, 48.0], [38.3, 48.6], [39.2, 48.8], [39.9, 49.0], [40.4, 49.1], [41.0, 49.1], [41.8, 48.9], [42.6, 48.6], [43.3, 48.2],
  [43.9, 47.6], [44.3, 47.0], [44.8, 46.5], [45.5, 45.7], ...DAGESTAN, ...COAST, [37.5, 46.95],
]
// From June 1919 South Russia reaches into Ukraine and Crimea: the west and south of its outline.
const SOUTH_TAIL = [...DAGESTAN, [42.0, 42.2], [40.2, 43.0], [38.5, 43.8], [37.0, 44.4], [36.0, 44.2], [33.5, 44.2], [32.0, 44.9], [31.8, 45.4]]
const TAURIDA_1919 = [[32.4, 46.1], [32.6, 46.45], [33.3, 46.75], [34.1, 47.35], [34.9, 47.7], [35.0, 48.2]]
const RIGHT_BANK_1919 = [[30.4, 46.0], [29.9, 46.5], [29.8, 47.0], [30.3, 47.6], [30.6, 48.3], [31.0, 48.8], [30.8, 49.4], [30.3, 49.9], [30.1, 50.3]]
// June: Kharkiv (25 June), Yekaterinoslav (27–30 June), Tsaritsyn (30 June), Crimea and northern Taurida.
const SOUTH_JUN_1919 = [
  ...TAURIDA_1919, [35.1, 48.6], [35.7, 49.0], [36.0, 49.6], [35.95, 50.15], [36.5, 50.75], [37.4, 50.55], [38.3, 50.4], [39.2, 50.5], [40.3, 50.6],
  [41.2, 50.7], [42.1, 51.0], [43.0, 50.6], [43.8, 49.9], [44.4, 49.2], [44.8, 48.9], [45.0, 48.4], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6],
  ...SOUTH_TAIL,
]
const EAST_JUL_1919 = [[45.3, 49.2], [45.2, 48.5], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6]]
// July: Balashov, Kamyshin (28 July) and Poltava (29 July).
const SOUTH_JUL_1919 = [
  ...TAURIDA_1919, [35.1, 48.6], [34.6, 48.9], [34.3, 49.3], [34.2, 49.7], [34.8, 50.2], [35.6, 50.5], [36.5, 50.85], [37.3, 50.9], [38.2, 51.0], [39.2, 50.9],
  [40.1, 51.1], [41.0, 51.5], [42.0, 51.6], [43.0, 51.8], [43.7, 51.4], [44.5, 50.6], [45.3, 50.3], [45.6, 49.9], ...EAST_JUL_1919, ...SOUTH_TAIL,
]
// The Don–Tsaritsyn end from August: the Red August offensive pushes the Don Army back to the Don,
// Kamyshin and Balashov lost.
const DON_AUG_1919 = [[40.0, 50.6], [41.0, 50.2], [42.0, 50.0], [43.0, 49.7], [44.0, 49.4], [44.8, 49.0], [45.1, 48.5], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6]]
// August: Kherson and Mykolaiv (18–20 August), Odessa (23 August), Kiev (31 August).
const SOUTH_AUG_1919 = [
  ...RIGHT_BANK_1919, [30.3, 50.6], [30.9, 50.6], [31.8, 50.3], [32.8, 50.4], [33.6, 50.6], [34.4, 51.0], [35.2, 51.1], [36.0, 51.1], [37.0, 51.0],
  [38.0, 51.0], [39.0, 50.9], ...DON_AUG_1919, ...SOUTH_TAIL,
]
// September: Kursk (20 September), Nezhin, Glukhov; the Don Army back on the Khopyor.
const SOUTH_SEP_1919 = [
  ...RIGHT_BANK_1919, [30.3, 50.6], [30.8, 50.9], [31.7, 51.2], [32.7, 51.5], [33.6, 51.8], [34.6, 51.8], [35.5, 52.0], [36.3, 52.0], [37.2, 51.9],
  [38.0, 51.85], [38.8, 51.6], [39.3, 51.2], [40.0, 51.2], [41.0, 51.3], [41.8, 51.2], [42.6, 50.7], [43.4, 50.2], [44.2, 49.7], [44.9, 49.2],
  [45.2, 48.5], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6], ...SOUTH_TAIL,
]
// October: Chernigov (12 October), Oryol (13 October, lost 20 October); Voronezh lost (24 October).
const SOUTH_OCT_1919 = [
  ...RIGHT_BANK_1919, [30.3, 50.6], [30.5, 51.0], [30.9, 51.6], [31.6, 51.8], [32.5, 52.0], [33.3, 52.3], [34.2, 52.35], [35.0, 52.6], [35.6, 52.65],
  [36.3, 52.6], [37.2, 52.5], [37.9, 52.2], [38.6, 51.95], [39.0, 51.5], [39.6, 51.1], [40.2, 51.2], [41.0, 51.3], [41.8, 51.2], [42.6, 50.7],
  [43.4, 50.2], [44.2, 49.7], [44.9, 49.2], [45.2, 48.5], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6], ...SOUTH_TAIL,
]
// November: Kastornoye (15 November) and Kursk (18 November) lost; Kiev still held.
const SOUTH_NOV_1919 = [
  ...RIGHT_BANK_1919, [30.3, 50.6], [30.6, 50.9], [31.2, 51.0], [32.3, 51.2], [33.4, 51.3], [34.4, 51.3], [35.3, 51.15], [36.2, 51.0], [37.1, 50.8],
  [38.0, 50.7], [38.9, 50.8], [39.6, 50.7], [40.4, 50.5], [41.4, 50.3], [42.4, 50.0], [43.4, 49.6], [44.2, 49.4], [44.9, 49.1], [45.2, 48.5],
  [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6], ...SOUTH_TAIL,
]
// December: Kharkiv (12 December), Kiev (16 December), Yekaterinoslav, the Donbas and Lugansk lost;
// Tsaritsyn held until 3 January.
const SOUTH_DEC_1919 = [
  [30.4, 46.0], [29.9, 46.5], [29.8, 47.0], [30.2, 47.7], [30.5, 48.3], [31.2, 48.6], [32.0, 48.9], [32.8, 48.9], [33.5, 48.7], [34.2, 48.4], [34.8, 48.1],
  [35.6, 48.1], [36.4, 48.2], [37.2, 48.3], [38.0, 48.2], [38.8, 48.1], [39.6, 48.3], [40.4, 48.5], [41.2, 48.5], [42.0, 48.6], [43.0, 48.8], [44.0, 48.9],
  [44.7, 49.0], [45.1, 48.6], [45.3, 47.7], [45.8, 47.0], [46.5, 46.5], [47.3, 45.6], ...SOUTH_TAIL,
]
// January 1920: Tsaritsyn (3 January), Rostov and Novocherkassk (7–8 January) lost: the Don and
// the Manych; Crimea held at Perekop (Slashchov); Odessa until 7 February.
const SOUTH_JAN_1920 = [
  [39.2, 47.0], [39.7, 47.15], [40.3, 47.25], [41.0, 47.0], [41.7, 46.7], [42.5, 46.1], [43.5, 45.5], [44.5, 45.0], [45.6, 44.7], [47.2, 44.6],
  [48.0, 44.0], [49.0, 42.5], [49.6, 41.6], [47.0, 41.4], [44.5, 42.0], ...COAST, [38.3, 46.8],
]
const ODESSA_JAN_1920 = [[29.6, 46.4], [29.9, 47.0], [30.7, 47.25], [31.5, 47.0], [31.6, 46.6], [30.9, 46.3], [30.5, 46.0]]
// February: Stavropol lost; the battle of Yegorlykskaya (25 February – 2 March).
const SOUTH_FEB_1920 = [
  [39.2, 47.0], [39.7, 47.15], [40.3, 47.25], [40.6, 46.6], [41.3, 46.1], [41.7, 45.4], [42.0, 44.9], [42.8, 44.6], [43.5, 44.4], [44.5, 44.3],
  [45.5, 44.4], [46.8, 44.4], [47.2, 44.6], [48.0, 44.0], [49.0, 42.5], [49.6, 41.6], [47.0, 41.4], [44.5, 42.0], ...COAST, [38.3, 46.8],
]
// March: Yekaterinodar (17 March) and Novorossiysk (27 March) lost; the Kuban Army falls back along
// the coast past Tuapse to Sochi, where it surrendered on 2 May.
const TUAPSE_SOCHI = [[38.9, 44.25], [39.4, 44.35], [40.0, 43.9], [40.3, 43.5], [39.9, 43.3], [39.0, 43.9]]
const SOCHI = [[39.5, 43.85], [39.8, 43.95], [40.3, 43.5], [39.9, 43.3], [39.4, 43.6]]
// Wrangel. June 1920: northern Taurida to the Dnieper (Melitopol 10 June) and Berdyansk.
const WRANGEL_JUN_1920 = [
  [31.8, 45.4], [32.2, 46.2], [32.6, 46.55], [33.4, 46.85], [34.2, 47.45], [34.9, 47.55], [35.7, 47.35], [36.4, 47.15], [37.0, 46.95], [37.2, 46.6],
  [36.64, 45.6], [36.64, 44.8], [34.0, 44.1], [32.5, 44.8],
]
// July: up to Aleksandrovsk, Orikhiv and Pologi.
const WRANGEL_JUL_1920 = [
  [31.8, 45.4], [32.2, 46.2], [32.6, 46.55], [33.4, 46.85], [34.2, 47.45], [35.05, 47.9], [35.8, 47.7], [36.4, 47.55], [36.9, 47.25], [37.2, 46.9],
  [37.2, 46.6], [36.64, 45.6], [36.64, 44.8], [34.0, 44.1], [32.5, 44.8],
]
// The Kakhovka bridgehead, Soviet from 7 August 1920.
const KAKHOVKA = [[32.6, 46.55], [33.1, 46.7], [33.25, 46.45], [33.9, 46.5], [34.05, 46.85], [34.2, 47.45]]
// August: Aleksandrovsk lost; the Reds over the Dnieper at Kakhovka.
const WRANGEL_AUG_1920 = [
  [31.8, 45.4], [32.2, 46.2], ...KAKHOVKA, [34.9, 47.55], [35.7, 47.45], [36.4, 47.3], [37.0, 47.0], [37.2, 46.6], [36.64, 45.6], [36.64, 44.8],
  [34.0, 44.1], [32.5, 44.8],
]
// Ulagay's landing in the Kuban (14 August – 7 September 1920), round Primorsko-Akhtarsk and Timashevsk.
const ULAGAY = [[37.9, 46.15], [38.5, 46.1], [39.1, 45.75], [38.8, 45.45], [38.2, 45.6], [37.8, 45.9]]
// September: Aleksandrovsk, Volnovakha and Mariupol (29 September).
const WRANGEL_SEP_1920 = [
  [31.8, 45.4], [32.2, 46.2], ...KAKHOVKA, [35.05, 47.95], [35.6, 48.1], [36.5, 47.95], [37.4, 47.75], [37.75, 47.4], [37.9, 47.05], [37.6, 46.6],
  [36.64, 45.6], [36.64, 44.8], [34.0, 44.1], [32.5, 44.8],
]
// October: the trans-Dnieper operation fails; the Red counter-offensive (28 October) drives Wrangel
// back to the isthmuses. Crimea fell 11–16 November 1920.
const WRANGEL_OCT_1920 = [
  [31.8, 45.4], [32.2, 46.15], [32.8, 46.35], [33.6, 46.45], [34.6, 46.6], [35.3, 46.75], [35.8, 46.6], [35.6, 46.2], [36.64, 45.6], [36.64, 44.8],
  [34.0, 44.1], [32.5, 44.8],
]
// European Russia, the Baltic to the Urals: for the Soviet hole the source leaves in January 1920.
const RED_HEARTLAND = [[22, 42.5], [57.5, 42.5], [57.5, 68], [22, 68]]
// Russia without Transcaucasia: blank land in it is Soviet.
const RUSSIA_ZONE = [
  [27.3, 70.5], [27.3, 55.5], [30.5, 52], [30.5, 46.3], [36.5, 44.3], [40.0, 43.35], [42, 43.0], [44.5, 42.7], [46.5, 41.9], [48.5, 41.6], [53, 42],
  [54, 37], [60, 36], [75, 36.5], [80, 42], [87, 49], [97, 49.5], [106, 49], [116, 49.5], [120, 48], [130, 42], [179.9, 42], [179.9, 78], [27.3, 78],
]

// Kolchak's side, phase by phase: [from, to, front (EAST_FRONTS key), name, eastern edge].
const KOLCHAK = [
  ['1918-06', '1918-06', '1918-06', 'White movement', [[97, 40], [97, 80]]],
  ['1918-07', '1918-07', '1918-07', 'White movement', [[106, 40], [106, 80]]],
  ['1918-08', '1918-08', '1918-08', 'White movement', [[121, 40], [121, 80]]],
  ['1918-09', '1918-09', '1918-09', 'White movement'],
  ['1918-10', '1918-10', '1918-10', 'White movement'],
  ['1918-11', '1918-11', '1918-11', 'Russian State'],
  ['1918-12', '1918-12', '1918-12', 'Russian State'],
  ['1919-01', '1919-02', '1919-01', 'Russian State'],
  ['1919-03', '1919-03', '1919-03', 'Russian State'],
  ['1919-04', '1919-04', '1919-04', 'Russian State'],
  ['1919-05', '1919-05', '1919-05', 'Russian State'],
  ['1919-06', '1919-06', '1919-06', 'Russian State'],
  ['1919-07', '1919-07', '1919-07', 'Russian State'],
  ['1919-08', '1919-08', '1919-08', 'Russian State'],
  ['1919-09', '1919-09', '1919-09', 'Russian State'],
  ['1919-10', '1919-10', '1919-10', 'Russian State'],
  ['1919-11', '1919-11', '1919-11', 'Russian State'],
  ['1919-12', '1919-12', '1919-12', 'Russian State'],
]

export default [
  // ── Reset: Russia all Soviet for these months, whatever earlier phases drew ──
  ['White movement', '1918-06', '1918-10', { rename: 'Soviet Russia', wikidata: 'Q2184', member: '' }],
  ['Russian State', '1918-11', '1919-12', { rename: 'Soviet Russia', wikidata: 'Q2184', member: '' }],
  ['Russian Republic', '1920-01', '1920-01', { rename: 'Soviet Russia', wikidata: 'Q2184', member: '' }],
  ['South Russia', '1920-01', '1920-10', { rename: 'Soviet Russia', wikidata: 'Q2184', member: '' }],
  // The source's January 1920 leaves the Bolshevik heartland blank; and blank land anywhere in Russia is Soviet.
  ['Soviet Russia', '1920-01', '1920-01', { draw: RED_HEARTLAND, within: RUSSIA, sea: true, under: true, ...SOVIET }],
  ['Soviet Russia', '1918-05', '1920-11', { draw: RUSSIA_ZONE, within: RUSSIA, sea: true, under: true, ...SOVIET }],
  // In the Donbas the source draws Russia over the Ukrainian People's Republic in November–December 1918.
  ['Soviet Russia', '1918-11', '1918-12', { draw: [[36, 46.5], [41, 46.5], [41, 50.5], [36, 50.5]], within: [UKRAINE, 1919], sea: true, eraseFrom: ['Soviet Russia'] }],

  // ── The North (first, so it keeps the Pechora where it meets Kolchak's front) ──
  ...held('White movement', '1918-06', '1918-07', MURMAN), // the Murmansk Soviet broke with Moscow, 30 June 1918
  ...held('White movement', '1918-08', '1919-01', NORTH_1918), // Arkhangelsk, 2 August 1918
  ...held('White movement', '1919-02', '1919-04', NORTH_FEB_1919), // Shenkursk lost, 25 January 1919
  ...held('White movement', '1919-05', '1920-01', NORTH_MAY_1919), // Medvezhya Gora, May 1919; the Pechora
  ...held('White movement', '1920-02', '1920-02', MURMAN), // Arkhangelsk fell 21 February 1920, Murmansk 13 March

  // ── Yudenich ──
  ...held('White movement', '1919-05', '1919-07', NW_MAY_1919),
  ...held('White movement', '1919-08', '1919-09', NW_AUG_1919),
  ...held('White movement', '1919-10', '1919-10', NW_OCT_1919), // Gatchina retaken 3 November; the army interned in Estonia

  // ── The East ──
  ...held('White movement', '1918-06', '1918-06', SAMARA_JUN_1918),
  ...held('White movement', '1918-05', '1918-06', URAL_HOST_1918),
  ...KOLCHAK.flatMap(([from, to, front, as, edge]) => [
    ...held(as, from, to, east(EAST_FRONTS[front], edge)),
    [as, from, to, { draw: TUVA, within: ['Republic of Uryankhay', 1913], sea: true, under: true, as, wikidata: null, member: '' }],
  ]),
  ...held('White movement', '1918-06', '1918-06', PRIMORYE_JUN_1918),
  ...held('White movement', '1918-07', '1918-07', PRIMORYE_JUL_1918),
  ...held('White movement', '1918-08', '1918-08', PRIMORYE_AUG_1918),
  ...held('Russian State', '1919-08', '1919-08', URAL_COSSACKS_AUG_1919),
  ...held('Russian State', '1919-09', '1919-10', URAL_COSSACKS_SEP_1919),
  ...held('Russian State', '1919-11', '1919-12', URAL_COSSACKS_NOV_1919),
  ...held('Russian State', '1919-12', '1919-12', SEMIRECHYE),
  ...held('White movement', '1920-01', '1920-02', SEMIRECHYE),
  ...held('White movement', '1920-01', '1920-01', BEYOND_BAIKAL), // Kolchak resigned 4 January 1920; Irkutsk's Political Centre handed him over
  ...held('White movement', '1920-02', '1920-02', TRANSBAIKAL_FEB_1920),
  ...held('White movement', '1920-03', '1920-09', CHITA_1920, ['Far Eastern Republic']),
  ...held('White movement', '1918-07', '1919-06', TRANSCASPIA),
  ...held('South Russia', '1919-07', '1919-09', TRANSCASPIA_JUL_1919),
  ...held('South Russia', '1919-10', '1920-01', KRASNOVODSK),

  // ── The South ──
  ...held('White movement', '1918-05', '1918-05', DON_MAY_1918),
  ...held('White movement', '1918-06', '1918-06', DON_JUN_1918),
  ...held('White movement', '1918-07', '1918-07', SOUTH_JUL_1918),
  ...held('White movement', '1918-08', '1918-08', SOUTH_AUG_1918),
  ...held('White movement', '1918-09', '1918-09', SOUTH_SEP_1918),
  ...held('White movement', '1918-10', '1918-10', SOUTH_OCT_1918),
  ...held('White movement', '1918-11', '1918-12', SOUTH_NOV_1918),
  // The Germans left Crimea in November 1918; the Crimean Regional Government, with the Volunteers and the Allies.
  ...held('White movement', '1918-11', '1918-12', CRIMEA, ['Weimar Republic']),
  // The Armed Forces of South Russia, under Denikin from 8 January 1919.
  ...held('South Russia', '1919-01', '1919-03', CRIMEA, [UKRAINE]),
  ...held('South Russia', '1919-04', '1919-05', KERCH, [UKRAINE]),
  ...held('South Russia', '1919-01', '1919-01', SOUTH_JAN_1919, [UKRAINE]),
  ...held('South Russia', '1919-02', '1919-02', SOUTH_FEB_1919, [UKRAINE]),
  ...held('South Russia', '1919-03', '1919-04', SOUTH_MAR_1919, [UKRAINE]),
  ...held('White movement', '1919-03', '1919-05', VESHENSKAYA),
  ...held('South Russia', '1919-05', '1919-05', SOUTH_MAY_1919, [UKRAINE]),
  ...held('South Russia', '1919-06', '1919-06', SOUTH_JUN_1919, [UKRAINE]),
  ...held('South Russia', '1919-07', '1919-07', SOUTH_JUL_1919, [UKRAINE]),
  ...held('South Russia', '1919-08', '1919-08', SOUTH_AUG_1919, [UKRAINE]),
  ...held('South Russia', '1919-09', '1919-09', SOUTH_SEP_1919, [UKRAINE]),
  ...held('South Russia', '1919-10', '1919-10', SOUTH_OCT_1919, [UKRAINE]),
  ...held('South Russia', '1919-11', '1919-11', SOUTH_NOV_1919, [UKRAINE]),
  ...held('South Russia', '1919-12', '1919-12', SOUTH_DEC_1919, [UKRAINE]),
  ...held('South Russia', '1920-01', '1920-01', SOUTH_JAN_1920, [UKRAINE]),
  ...held('South Russia', '1920-01', '1920-01', ODESSA_JAN_1920, [UKRAINE]),
  ...held('South Russia', '1920-02', '1920-02', SOUTH_FEB_1920, [UKRAINE]),
  ...held('South Russia', '1920-03', '1920-03', TUAPSE_SOCHI),
  ...held('South Russia', '1920-04', '1920-04', SOCHI),
  ...held('South Russia', '1920-01', '1920-05', CRIMEA, [UKRAINE]), // Wrangel in command from 4 April 1920
  ...held('South Russia', '1920-06', '1920-06', WRANGEL_JUN_1920, [UKRAINE]),
  ...held('South Russia', '1920-07', '1920-07', WRANGEL_JUL_1920, [UKRAINE]),
  ...held('South Russia', '1920-08', '1920-08', WRANGEL_AUG_1920, [UKRAINE]),
  ...held('South Russia', '1920-08', '1920-08', ULAGAY),
  ...held('South Russia', '1920-09', '1920-09', WRANGEL_SEP_1920, [UKRAINE]),
  ...held('South Russia', '1920-10', '1920-10', WRANGEL_OCT_1920, [UKRAINE]),
]
