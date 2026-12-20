// Front lines of the Syrian civil war (July 2012 – December 2024) and of the Islamic State in Syria
// and Iraq (January 2014 – March 2019), drawn in stretches of months, one shape per side and stretch.
// Applied after modern.mjs, whose long fixed phases for these sides it replaces: it first drops the
// rows modern.mjs drew for them and gives Syria and Iraq back their pre-war shapes, then draws the
// sides on top, in this order (a later draw is cut out of an earlier one where they overlap):
//   1. the Islamic State's main body (drawn generously towards the sides drawn after it),
//   2. the Syrian opposition (rebels, Nusra/HTS included, and the US-backed garrison at al-Tanf),
//   3. North and East Syria (the Kurdish-led YPG/SDF),
//   4. Islamic State pockets inside those (Raqqa city in 2017, the Yarmouk basin, Hajin–Baghuz…),
//   5. Turkish-occupied northern Syria (Euphrates Shield 2016–17, Afrin 2018, Peace Spring 2019),
//      drawn as Turkey's (OHM calls it 'Turkey' until May 2022, 'Türkiye' after),
//   6. government enclaves inside the others (Idlib–Jisr al-Shughur to 2015, Deir ez-Zor's siege
//      2012–17, Hasakah city, Haditha and Ramadi in Iraq).
// Whatever is left is the Syrian government's ('Syrian Arab Republic'; from December 2024, when
// Damascus fell, OHM's new 'Syria') or Iraq's (Iraqi Kurdistan is part of Iraq after 2003).
// Each month shows the end of that month; fronts to within some 20–40 km. Small pockets (Old Homs,
// south Damascus, Fu'ah, Kuweires, Abu al-Duhur, Qamishli's government square) are not drawn.
//
// Sources: Wikipedia, "Syrian civil war" and "Template:Syrian Civil War detailed map" (its dated
// revisions), "Timeline of the Syrian civil war (2012–2024)", "Military intervention against ISIL",
// "Territorial control of the Islamic State", the articles on the battles named below (Aleppo,
// Raqqa 2013/2017, Kobani, Palmyra, Manbij, al-Bab, Mosul, Ramadi, Fallujah, Hawija, Hajin,
// Baghuz, the 2019–20 north-western Syria offensive, Operations Euphrates Shield, Olive Branch and
// Peace Spring, the 2024 opposition offensives) and the Institute for the Study of War's maps.

const ISIS = 'Q2429253' // the Islamic State (scripts/build-flags.mjs finds its flag by this)
const SY = ['Syrian Arab Republic', 2010]
const IQ = ['Iraq', 2010]

const inSyria = (name, wikidata) => (from, to, draw) => [name, from, to, { within: SY, wikidata, member: '', draw }]
const IS = inSyria('Islamic State', ISIS)
const OPP = inSyria('Syrian opposition', null)
const NES = inSyria('North and East Syria', null)
const GOV = inSyria('Syrian Arab Republic', 'Q131404661')
const IS_IQ = (from, to, draw) => ['Islamic State', from, to, { within: IQ, wikidata: ISIS, member: '', draw }]
const IRAQ = (from, to, draw) => ['Iraq', from, to, { within: IQ, wikidata: 'Q796', member: '', draw }]
// Turkey's row is 'Turkey' in OHM until May 2022 and 'Türkiye' from June 2022: the occupied land
// takes the name of the row it is shown with. (Dates are 'YYYY-MM', so they compare as strings.)
const TURKEY = (from, to, draw) => [
  ...(from <= '2022-05' ? [['Turkey', from, to < '2022-05' ? to : '2022-05', { within: SY, wikidata: 'Q43', member: '', draw }]] : []),
  ...(to >= '2022-06' ? [['Türkiye', from > '2022-06' ? from : '2022-06', to, { within: SY, wikidata: 'Q43', member: '', draw }]] : []),
]

// --- Shapes used more than once ---
// Afrin district: Kurdish-held from July 2012, Turkish-occupied from March 2018 (Olive Branch).
const AFRIN = [[36.5, 36.36], [36.72, 36.33], [36.88, 36.35], [36.98, 36.42], [37.02, 36.55], [37.0, 36.67], [37.0, 37.0], [36.4, 37.0]]
// Tell Rifaat and Menagh, taken by the SDF in February 2016, lost to the Turkish-backed SNA on 2 December 2024.
const TELL_RIFAAT = [[36.98, 36.42], [37.05, 36.39], [37.15, 36.4], [37.17, 36.47], [37.12, 36.55], [37.02, 36.56]]
// Manbij and its countryside between the Sajur and Lake Assad: SDF from June–August 2016 to 9 December 2024.
const MANBIJ = [[37.8, 36.62], [38.03, 36.68], [38.06, 36.66], [38.15, 36.5], [38.13, 36.38], [38.1, 36.32], [37.85, 36.33], [37.8, 36.45]]
// Kobani canton (before the siege and after it was retaken).
const KOBANI = [[37.98, 36.68], [38.3, 36.62], [38.6, 36.62], [38.8, 36.68], [38.8, 37.1], [38.0, 37.1]]
// The Euphrates Shield zone after al-Bab (23 February 2017): Azaz–al-Rai–Jarablus–al-Bab.
const EUPHRATES_SHIELD = [
  [37.0, 36.9], [37.0, 36.66], [37.02, 36.56], [37.12, 36.55], [37.18, 36.45], [37.3, 36.35], [37.5, 36.3], [37.65, 36.35],
  [37.75, 36.5], [37.8, 36.58], [37.85, 36.62], [38.03, 36.66], [38.05, 36.95],
]
// The Peace Spring zone, Tell Abyad to Ras al-Ain, down to the M4 (9–17 October 2019).
const PEACE_SPRING = [[38.8, 37.1], [38.75, 36.55], [38.9, 36.5], [39.3, 36.55], [39.7, 36.58], [40.0, 36.58], [40.2, 36.7], [40.25, 37.1]]
// The 55-km zone around the US garrison at al-Tanf, held by Maghawir al-Thawra from March 2016.
const TANF = [[37.97, 33.5], [38.16, 33.89], [38.63, 34.0], [39.1, 33.89], [39.29, 33.5], [39.1, 33.11], [38.63, 33.0], [38.16, 33.11]]
// The north-east from the Euphrates to the Tigris, west part (Jarablus bridge to Tishrin dam).
const NE_WEST = [[38.0, 37.5], [38.03, 36.85], [38.06, 36.66], [38.15, 36.5], [38.13, 36.38]]
const NE_EAST = [[42.6, 36.6], [42.6, 37.5]] // round the Iraqi border (cut to Syria)
// The SDF's land south of the Euphrates from Tabqa to Raqqa (June 2017 on).
const SOUTH_BANK = [[38.2, 36.0], [38.55, 35.95], [39.0, 35.97], [39.3, 35.85], [39.2, 35.78], [38.6, 35.75], [38.25, 35.8]]
// The north-east after Deir ez-Zor (November 2017): everything east of the Euphrates but the
// government's villages across the river from Deir ez-Zor (Husseiniyah to Khasham).
const NE_FULL = [
  ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.55, 35.9], [39.0, 35.92], [39.4, 35.85], [39.7, 35.73], [40.05, 35.42], [40.35, 35.35],
  [40.5, 35.1], [40.75, 34.7], [40.95, 34.42], [41.3, 34.4], ...NE_EAST,
]
// The Islamic State's Syrian west, from the Turkish border by Akhtarin down to the Khanasir road.
const IS_NW = [[37.28, 37.1], [37.28, 36.6], [37.22, 36.45], [37.35, 36.3], [37.55, 36.22], [37.62, 36.05], [37.62, 35.85]]
// …after the army's corridor to Kuweires airbase (10 November 2015).
const IS_NW_KUWEIRES = [[37.28, 37.1], [37.28, 36.6], [37.22, 36.45], [37.35, 36.3], [37.5, 36.27], [37.6, 36.24], [37.72, 36.18], [37.72, 36.0], [37.62, 35.85]]
// …and round its north-east, along the Iraqi and Turkish borders (the Kurdish north is drawn over it).
const IS_ROUND = [[42.0, 34.5], [42.0, 37.2], [39.95, 37.2]]
// The east of the eastern Hama desert (Uqayribat), held by the Islamic State until October 2017.
const IS_HAMA = [[37.55, 35.55], [37.45, 35.3], [37.4, 35.1]]
// In Iraq: the south and west, from Samarra round Fallujah and the Anbar desert to the Syrian border.
const IQ_SOUTH = [
  [43.6, 33.95], [43.9, 33.65], [44.1, 33.4], [44.0, 33.2], [43.7, 33.25], [43.35, 33.3], [43.0, 33.2], [42.2, 32.7], [41.0, 32.3],
  [39.0, 32.2], [38.5, 33.8], [40.5, 34.8],
]
// The Jazira desert and western Anbar (Anah, Rawa, al-Qaim) after Fallujah, closing on the Syrian border.
const IQ_WEST = [[42.45, 34.3], [42.25, 34.25], [42.1, 34.05], [41.6, 34.05], [41.2, 34.1], [40.9, 34.25], [40.5, 34.8]]
const HAWIJA = [[43.35, 35.55], [43.75, 35.65], [44.1, 35.45], [44.05, 35.2], [43.6, 35.1], [43.3, 35.3]]
// The north-west's rebel heartland after the March 2020 ceasefire (Idlib, the Jisr al-Shughur hills, western Aleppo).
const IDLIB_2020 = [
  [36.15, 35.68], [36.1, 35.95], [36.4, 36.05], [36.6, 36.4], [36.95, 36.4], [36.97, 36.25], [36.93, 36.1], [36.85, 36.0], [36.78, 35.9],
  [36.7, 35.8], [36.58, 35.7], [36.4, 35.65], [36.25, 35.65],
]
// The north-west's head, Latakia mountains to the Afrin border, before and after Salma and Rabia fell (January 2016).
const NW_LATAKIA = [[36.0, 35.62], [36.05, 35.95], [36.4, 36.05], [36.6, 36.4]]
const NW_HEAD = [[36.2, 35.65], [36.15, 35.95], [36.4, 36.05], [36.6, 36.4], [36.95, 36.4], [37.02, 36.33]]

export default [
  // --- Reset: what modern.mjs drew for these sides goes, and Syria and Iraq are whole again ---
  ['Syrian Arab Republic', '2014-01', '2024-11', { restore: 2010, under: true }],
  ['Syrian Arab Republic', '2024-12', '2024-12', { restore: 2010, under: true, as: 'Syria', wikidata: 'Q858', member: '' }],
  ['Iraq', '2014-01', '2017-12', { restore: 2010, under: true }],

  // --- 1. The Islamic State's main body ---
  // In Syria. January 2014: it drove the other rebels out of Raqqa and the east of Aleppo province
  // (al-Bab, Manbij, Jarablus); Deir ez-Zor stayed with the rebels and Nusra (drawn over it below)
  // until Abu Kamal (late June) and Mayadin (3 July) went over.
  IS('2014-01', '2014-06', [...IS_NW, ...IS_HAMA, [38.0, 35.05], [38.8, 35.2], [39.55, 35.35], [40.3, 34.6], [41.0, 34.2], ...IS_ROUND]),
  // July 2014 – April 2015: all of Deir ez-Zor but the city's besieged government half, the desert to Iraq.
  IS('2014-07', '2015-04', [...IS_NW, ...IS_HAMA, [38.0, 34.95], [38.7, 35.05], [39.3, 34.9], [39.8, 34.6], [40.3, 34.1], [40.8, 33.6], ...IS_ROUND]),
  // May 2015: Sukhnah, Palmyra (21 May) and al-Tanf (22 May) — the desert east of Homs.
  IS('2015-05', '2015-07', [
    ...IS_NW, ...IS_HAMA, [37.75, 34.9], [37.85, 34.6], [37.75, 34.3], [37.9, 34.0], [38.2, 33.6], [38.6, 33.2], [40.0, 32.5], ...IS_ROUND,
  ]),
  // August 2015: al-Qaryatayn (6 August).
  IS('2015-08', '2015-10', [
    ...IS_NW, ...IS_HAMA, [37.75, 34.9], [37.85, 34.6], [37.75, 34.4], [37.4, 34.35], [37.15, 34.3], [37.2, 34.1], [37.6, 33.9], [38.2, 33.6],
    [38.6, 33.2], [40.0, 32.5], ...IS_ROUND,
  ]),
  // With Russian air support (from 30 September 2015) the army reached Kuweires (10 November)…
  IS('2015-11', '2016-02', [
    ...IS_NW_KUWEIRES, ...IS_HAMA, [37.75, 34.9], [37.85, 34.6], [37.75, 34.4], [37.4, 34.35], [37.15, 34.3], [37.2, 34.1], [37.6, 33.9],
    [38.2, 33.6], [38.6, 33.2], [40.0, 32.5], ...IS_ROUND,
  ]),
  // …and retook Palmyra (27 March 2016) and al-Qaryatayn (3 April); rebels took al-Tanf (4 March).
  IS('2016-03', '2016-11', [...IS_NW_KUWEIRES, ...IS_HAMA, [37.75, 34.95], [38.3, 34.75], [38.4, 34.3], [38.8, 33.95], [39.3, 33.7], [40.0, 33.6], ...IS_ROUND]),
  // The Islamic State took Palmyra back on 11 December 2016.
  IS('2016-12', '2017-01', [
    ...IS_NW_KUWEIRES, ...IS_HAMA, [37.75, 34.9], [37.8, 34.6], [37.8, 34.45], [38.3, 34.2], [38.8, 33.95], [39.3, 33.7], [40.0, 33.6], ...IS_ROUND,
  ]),
  // February 2017: the army took the land south of al-Bab (Tadef) as Turkey's allies took the town.
  IS('2017-02', '2017-02', [
    [37.28, 37.1], [37.28, 36.6], [37.35, 36.4], [37.5, 36.32], [37.7, 36.3], [37.8, 36.2], [37.75, 36.0], [37.62, 35.85], ...IS_HAMA,
    [37.75, 34.9], [37.8, 34.6], [37.8, 34.45], [38.3, 34.2], [38.8, 33.95], [39.3, 33.7], [40.0, 33.6], ...IS_ROUND,
  ]),
  // March 2017: Palmyra again (2 March); the army reached the Euphrates at Khafsah (7 March),
  // leaving the Islamic State Maskanah (until 4 June) and the Hama desert.
  IS('2017-03', '2017-05', [
    [38.2, 36.3], [37.95, 36.1], [37.85, 35.95], [37.7, 35.55], [37.45, 35.3], [37.4, 35.1], [37.75, 34.95], [38.35, 34.75], [38.4, 34.3],
    [38.8, 33.95], [39.3, 33.7], [40.0, 33.6], ...IS_ROUND,
  ]),
  // June 2017: the army along the south of Lake Assad to Resafa, and east to the Iraqi border north of al-Tanf.
  IS('2017-06', '2017-06', [
    [38.3, 35.85], [38.75, 35.55], [38.8, 35.2], [38.6, 34.8], [39.0, 34.4], [39.95, 33.95], ...IS_ROUND, [39.0, 36.3],
  ]),
  // The Hama desert, cut off by the army's advances (until early October 2017).
  IS('2017-06', '2017-09', [[37.35, 35.0], [37.9, 35.0], [37.9, 35.3], [37.4, 35.3]]),
  // July 2017: the army down the Euphrates' south bank towards Ma'adan.
  IS('2017-07', '2017-07', [[39.3, 35.85], [39.2, 35.6], [38.8, 35.2], [38.6, 34.8], [39.0, 34.4], [39.95, 33.95], [42.0, 34.5], [41.3, 35.8], [40.5, 36.0], [39.3, 36.1]]),
  // August 2017: al-Sukhnah (12 August), Ma'adan.
  IS('2017-08', '2017-08', [[39.6, 35.8], [39.5, 35.5], [39.2, 35.1], [39.0, 34.9], [39.0, 34.4], [39.95, 33.95], [42.0, 34.5], [41.3, 35.8], [40.5, 36.0], [39.6, 36.1]]),
  // September 2017: the siege of Deir ez-Zor broken (5 September); the SDF on the east bank.
  IS('2017-09', '2017-09', [[40.15, 35.25], [40.25, 35.45], [40.6, 35.6], [41.3, 35.6], [42.0, 34.5], [39.95, 33.95], [39.5, 34.5], [40.0, 34.9]]),
  // October 2017: Mayadin (14 October) to the army, al-Omar oilfield (22 October) to the SDF.
  IS('2017-10', '2017-10', [[40.4, 34.95], [40.5, 35.0], [40.7, 35.05], [41.3, 35.3], [42.0, 34.5], [41.0, 34.2], [40.5, 34.3], [40.2, 34.6]]),

  // In Iraq. January 2014: Fallujah and parts of Ramadi.
  IS_IQ('2014-01', '2014-05', [[43.25, 33.35], [43.55, 33.5], [43.95, 33.45], [44.0, 33.3], [43.8, 33.2], [43.4, 33.3]]),
  // June 2014: Mosul (10 June), Tikrit, Tal Afar, Hawija, al-Qaim, Rutba, northern Diyala.
  IS_IQ('2014-06', '2014-07', [
    [40.8, 36.2], [41.6, 36.2], [42.1, 36.2], [42.35, 36.45], [42.7, 36.5], [43.0, 36.5], [43.15, 36.42], [43.22, 36.3], [43.3, 36.1],
    [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [44.45, 34.95], [44.6, 34.75], [44.9, 34.45],
    [45.2, 34.35], [45.15, 34.15], [44.8, 34.2], [44.4, 34.4], [44.0, 34.35], [43.75, 34.15], ...IQ_SOUTH,
  ]),
  // August 2014: Sinjar (3 August), Zumar, the Nineveh plains (Qaraqosh, Bashiqa, Tel Keppe), Jalawla.
  IS_IQ('2014-08', '2014-11', [
    [40.8, 36.7], [41.9, 36.75], [42.4, 36.75], [42.75, 36.6], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45], [43.45, 36.3], [43.4, 36.1],
    [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [44.45, 34.95], [44.6, 34.75], [44.9, 34.45],
    [45.2, 34.35], [45.15, 34.15], [44.8, 34.2], [44.4, 34.4], [44.0, 34.35], [43.75, 34.15], ...IQ_SOUTH,
  ]),
  // December 2014: the Kurds back north of Mount Sinjar (17–21 December) and in Zumar; Diyala cleared.
  IS_IQ('2014-12', '2015-03', [
    [40.8, 36.3], [41.6, 36.32], [42.1, 36.32], [42.35, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45], [43.45, 36.3],
    [43.4, 36.1], [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [44.3, 34.9], [44.0, 34.6],
    [43.95, 34.4], [43.75, 34.15], ...IQ_SOUTH,
  ]),
  // April 2015: Tikrit retaken (1 April). (Ramadi, 17 May, is the enclave below ending.)
  IS_IQ('2015-04', '2015-10', [
    [40.8, 36.3], [41.6, 36.32], [42.1, 36.32], [42.35, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45], [43.45, 36.3],
    [43.4, 36.1], [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [44.1, 34.95], [43.75, 34.8],
    [43.5, 34.6], [43.4, 34.3], ...IQ_SOUTH,
  ]),
  // November 2015: Sinjar (13 November) and Baiji (October). (Ramadi, 28 December: the enclave below.)
  IS_IQ('2015-11', '2016-03', [
    [40.8, 36.1], [41.6, 36.12], [42.1, 36.2], [42.35, 36.35], [42.4, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45],
    [43.45, 36.3], [43.4, 36.1], [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [43.8, 35.05],
    [43.45, 35.0], [43.4, 34.6], [43.4, 34.3], ...IQ_SOUTH,
  ]),
  // April 2016: Hit (14 April); Fallujah besieged. May 2016: Rutba (19 May).
  ...[['2016-04', '2016-04', [[42.1, 34.05], [41.7, 33.5], [40.6, 32.8], [40.2, 32.9], [38.5, 33.8], [40.5, 34.8]]],
    ['2016-05', '2016-05', [[42.1, 34.05], [41.6, 34.05], [41.2, 34.1], [40.9, 34.25], [40.5, 34.8]]]].map(([from, to, west]) => IS_IQ(from, to, [
    [40.8, 36.1], [41.6, 36.12], [42.1, 36.2], [42.35, 36.35], [42.4, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45],
    [43.45, 36.3], [43.4, 36.1], [43.3, 35.9], [43.45, 35.7], [43.7, 35.6], [44.05, 35.5], [44.2, 35.3], [44.15, 35.1], [43.8, 35.05],
    [43.45, 35.0], [43.4, 34.6], [43.4, 34.3], [43.4, 34.0], [43.2, 33.75], [43.55, 33.55], [43.95, 33.45], [43.95, 33.25], [43.7, 33.22],
    [43.62, 33.42], [43.3, 33.6], [42.85, 33.98], [42.45, 34.3], [42.25, 34.25], ...west,
  ])),
  // June 2016: Fallujah (26 June).
  IS_IQ('2016-06', '2016-07', [
    [40.8, 36.1], [41.6, 36.12], [42.1, 36.2], [42.35, 36.35], [42.4, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45],
    [43.45, 36.3], [43.4, 36.1], [43.35, 35.9], [43.3, 35.85], [43.5, 35.65], [44.05, 35.5], [44.15, 35.2], [43.75, 35.0], [43.45, 35.05],
    [43.1, 35.0], [42.8, 34.6], ...IQ_WEST,
  ]),
  // August 2016: Qayyarah (25 August) and Shirqat (22 September) cut off the Hawija pocket.
  IS_IQ('2016-08', '2016-09', [
    [40.8, 36.1], [41.6, 36.12], [42.1, 36.2], [42.35, 36.35], [42.4, 36.5], [42.75, 36.55], [43.0, 36.6], [43.25, 36.55], [43.4, 36.45],
    [43.45, 36.3], [43.4, 36.1], [43.3, 35.95], [43.1, 35.85], [42.95, 35.5], [43.05, 35.2], [42.9, 34.9], [42.7, 34.55], ...IQ_WEST,
  ]),
  IS_IQ('2016-08', '2017-09', HAWIJA), // retaken 5 October 2017
  // October 2016: the battle for Mosul (from 17 October): the Nineveh plains, up to the city's east.
  IS_IQ('2016-10', '2016-10', [
    [40.8, 36.1], [41.6, 36.12], [42.1, 36.2], [42.35, 36.35], [42.4, 36.5], [42.75, 36.55], [43.0, 36.58], [43.2, 36.45], [43.25, 36.35],
    [43.25, 36.2], [43.2, 36.1], [43.1, 35.85], [42.95, 35.5], [43.05, 35.2], [42.9, 34.9], [42.7, 34.55], ...IQ_WEST,
  ]),
  // November 2016: the militias cut Mosul and Tal Afar off from the desert to the west (23 November).
  IS_IQ('2016-11', '2016-12', [
    [42.25, 36.45], [42.6, 36.45], [43.0, 36.5], [43.15, 36.45], [43.22, 36.35], [43.2, 36.25], [43.1, 36.15], [42.8, 36.18], [42.45, 36.22], [42.25, 36.32],
  ]),
  IS_IQ('2016-11', '2017-05', [ // Ba'aj, Hatra, the Jazira desert and western Anbar
    [40.8, 36.0], [41.6, 36.05], [42.1, 36.05], [42.5, 36.05], [42.9, 35.95], [43.05, 35.75], [42.95, 35.5], [43.05, 35.2], [42.9, 34.9],
    [42.7, 34.55], ...IQ_WEST,
  ]),
  // East Mosul retaken (24 January 2017); West Mosul from 19 February.
  IS_IQ('2017-01', '2017-02', [[42.25, 36.45], [42.6, 36.45], [43.0, 36.45], [43.13, 36.38], [43.13, 36.28], [43.05, 36.2], [42.8, 36.18], [42.45, 36.22], [42.25, 36.32]]),
  IS_IQ('2017-03', '2017-05', [[42.25, 36.45], [42.6, 36.45], [43.0, 36.45], [43.1, 36.38], [43.08, 36.32], [42.8, 36.25], [42.45, 36.22], [42.25, 36.32]]),
  // June 2017: Ba'aj and the border taken; Mosul's old city (retaken 10 July) is too small to draw.
  IS_IQ('2017-06', '2017-07', [[42.25, 36.45], [42.65, 36.45], [42.8, 36.35], [42.6, 36.25], [42.25, 36.3]]), // Tal Afar, retaken by 31 August
  IS_IQ('2017-06', '2017-08', [[40.5, 35.0], [41.5, 34.9], [42.2, 34.75], [42.5, 34.45], [42.25, 34.25], [42.1, 34.05], [41.6, 34.05], [41.2, 34.1], [40.9, 34.25]]),
  // Anah (21 September); Rawa and al-Qaim held out until November.
  IS_IQ('2017-09', '2017-10', [[40.5, 35.0], [41.4, 34.85], [41.85, 34.6], [42.0, 34.55], [41.85, 34.35], [41.6, 34.15], [41.2, 34.1], [40.9, 34.25]]),

  // --- 2. The Syrian opposition ---
  // The north-west. July 2012: the battle for Aleppo (from 19 July) gave the rebels the city's
  // east and the countryside to the north and east (Azaz, al-Bab, Manbij, Jarablus); with the
  // villages of Idlib and Jabal al-Zawiya. (The towns along the Jisr al-Shughur–Idlib road stayed
  // with the government: an enclave below.)
  OPP('2012-07', '2012-09', [
    ...NW_LATAKIA, [36.6, 37.0], [38.1, 37.0], [38.05, 36.7], [38.2, 36.4], [37.85, 36.25], [37.6, 36.28], [37.4, 36.22], [37.22, 36.2],
    [37.15, 36.2], [37.1, 36.26], [37.0, 36.2], [36.95, 36.08], [36.85, 35.98], [36.75, 35.95], [36.7, 35.75], [36.65, 35.58], [36.55, 35.45],
    [36.4, 35.5], [36.3, 35.6], [36.15, 35.6],
  ]),
  // October 2012: Ma'arrat al-Nu'man (9 October) and Saraqib (2 November); then Maskanah and the
  // Jarrah airbase (February 2013).
  OPP('2012-10', '2013-12', [
    ...NW_LATAKIA, [36.6, 37.0], [38.1, 37.0], [38.05, 36.7], [38.2, 36.4], [38.25, 36.0], [38.15, 35.9], [37.85, 35.92], [37.6, 36.05],
    [37.45, 36.08], [37.3, 36.15], [37.22, 36.2], [37.15, 36.2], [37.1, 36.26], [37.0, 36.2], [36.95, 36.08], [36.95, 35.85], [36.8, 35.6],
    [36.7, 35.45], [36.55, 35.4], [36.4, 35.5], [36.3, 35.6], [36.15, 35.6],
  ]),
  // January 2014: the Islamic State took everything east of Akhtarin and al-Bab.
  OPP('2014-01', '2015-02', [
    ...NW_LATAKIA, [36.6, 37.0], [37.25, 37.0], [37.28, 36.6], [37.22, 36.45], [37.2, 36.3], [37.22, 36.22], [37.15, 36.2], [37.1, 36.26],
    [37.0, 36.2], [36.95, 36.08], [37.0, 35.85], [36.9, 35.6], [36.75, 35.42], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45], [36.3, 35.6], [36.15, 35.6],
  ]),
  // March–May 2015: Jaish al-Fatah took Idlib (28 March), Jisr al-Shughur (25 April) and Ariha
  // (28 May); then Abu al-Duhur airbase (9 September).
  OPP('2015-03', '2015-09', [
    ...NW_LATAKIA, [36.6, 37.0], [37.25, 37.0], [37.28, 36.6], [37.22, 36.45], [37.2, 36.3], [37.22, 36.22], [37.15, 36.2], [37.1, 36.26],
    [37.0, 36.2], [36.95, 36.08], [37.05, 35.95], [37.2, 35.8], [37.15, 35.5], [36.85, 35.38], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45],
    [36.3, 35.6], [36.15, 35.6],
  ]),
  // October 2015: the Russian-backed offensive south of Aleppo (al-Hader, November).
  OPP('2015-10', '2015-12', [
    ...NW_LATAKIA, [36.6, 37.0], [37.25, 37.0], [37.28, 36.6], [37.22, 36.45], [37.2, 36.3], [37.22, 36.22], [37.15, 36.2], [37.1, 36.26],
    [37.0, 36.2], [36.95, 36.1], [36.92, 35.98], [37.1, 35.85], [37.15, 35.5], [36.85, 35.38], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45],
    [36.3, 35.6], [36.15, 35.6],
  ]),
  // January 2016: Salma (12 January) and Rabia (24 January) in the Latakia mountains.
  OPP('2016-01', '2016-01', [
    ...NW_HEAD.slice(0, 4), [36.6, 37.0], [37.25, 37.0], [37.28, 36.6], [37.22, 36.45], [37.2, 36.3], [37.22, 36.22], [37.15, 36.2], [37.1, 36.26],
    [37.0, 36.2], [36.95, 36.1], [36.92, 35.98], [37.1, 35.85], [37.15, 35.5], [36.85, 35.38], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45], [36.3, 35.6],
  ]),
  // February 2016: the army reached Nubl and Zahraa (3 February), cutting the road to Azaz; the
  // SDF took Tell Rifaat. East Aleppo, besieged from July, fell in December 2016.
  OPP('2016-02', '2016-11', [
    ...NW_HEAD, [37.12, 36.27], [37.22, 36.22], [37.22, 36.16], [37.12, 36.16], [37.05, 36.12], [36.95, 36.05], [36.95, 35.95], [37.1, 35.85],
    [37.15, 35.5], [36.85, 35.38], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45], [36.3, 35.6],
  ]),
  OPP('2016-02', '2016-08', [[37.0, 36.75], [37.0, 36.56], [37.1, 36.52], [37.2, 36.46], [37.3, 36.52], [37.3, 36.75]]), // the Azaz pocket (then Turkey's zone)
  OPP('2016-12', '2017-12', [
    ...NW_HEAD, [37.1, 36.27], [37.12, 36.2], [37.05, 36.12], [36.95, 36.05], [36.95, 35.95], [37.15, 35.85], [37.3, 35.7], [37.2, 35.45],
    [36.9, 35.35], [36.6, 35.3], [36.45, 35.4], [36.35, 35.45], [36.3, 35.6],
  ]),
  // January 2018: Abu al-Duhur (20 January) and everything east of the Hejaz railway.
  OPP('2018-01', '2019-04', [
    ...NW_HEAD, [37.1, 36.27], [37.12, 36.2], [37.05, 36.12], [36.98, 36.05], [37.0, 35.95], [36.97, 35.8], [36.95, 35.6], [36.9, 35.48],
    [36.75, 35.35], [36.62, 35.28], [36.5, 35.3], [36.42, 35.38], [36.35, 35.42], [36.3, 35.55],
  ]),
  // May 2019: Kafr Nabudah and Qal'at al-Madiq.
  OPP('2019-05', '2019-07', [
    ...NW_HEAD, [37.1, 36.27], [37.12, 36.2], [37.05, 36.12], [36.98, 36.05], [37.0, 35.95], [36.97, 35.8], [36.95, 35.6], [36.9, 35.48],
    [36.75, 35.35], [36.62, 35.28], [36.55, 35.45], [36.4, 35.47], [36.32, 35.55],
  ]),
  // August 2019: Khan Shaykhun (21 August) and the pocket of Morek and al-Lataminah.
  OPP('2019-08', '2019-11', [
    ...NW_HEAD, [37.1, 36.27], [37.12, 36.2], [37.05, 36.12], [36.98, 36.05], [37.0, 35.95], [36.97, 35.8], [36.95, 35.6], [36.85, 35.52],
    [36.7, 35.5], [36.55, 35.5], [36.42, 35.5], [36.32, 35.55],
  ]),
  // December 2019: the villages east of Ma'arrat al-Nu'man.
  OPP('2019-12', '2019-12', [
    ...NW_HEAD, [37.1, 36.27], [37.12, 36.2], [37.05, 36.12], [36.98, 36.05], [37.0, 35.95], [36.97, 35.8], [36.88, 35.72], [36.75, 35.66],
    [36.68, 35.55], [36.55, 35.5], [36.42, 35.5], [36.32, 35.55],
  ]),
  // January 2020: Ma'arrat al-Nu'man (28 January) and the south-west of Aleppo.
  OPP('2020-01', '2020-01', [
    ...NW_HEAD, [37.1, 36.27], [37.1, 36.2], [37.0, 36.1], [36.92, 36.0], [36.88, 35.85], [36.8, 35.75], [36.7, 35.7], [36.6, 35.62],
    [36.5, 35.55], [36.4, 35.55], [36.32, 35.58],
  ]),
  // February 2020: Saraqib, the whole M5 and the west of Aleppo; the ceasefire of 5 March held until 2024.
  OPP('2020-02', '2024-10', IDLIB_2020),
  // 27–30 November 2024: Hayat Tahrir al-Sham's offensive took Aleppo, Saraqib and Ma'arrat al-Nu'man.
  OPP('2024-11', '2024-11', [
    [36.15, 35.68], [36.1, 35.95], [36.4, 36.05], [36.6, 36.4], [36.95, 36.4], [37.05, 36.33], [37.15, 36.3], [37.25, 36.25], [37.25, 36.12],
    [37.1, 36.0], [37.0, 35.8], [36.9, 35.55], [36.75, 35.5], [36.55, 35.52], [36.3, 35.55], [36.25, 35.62],
  ]),

  // The east, 2012–14. Tell Abyad (19 September 2012) and Ras al-Ain (8 November); the Euphrates
  // below Deir ez-Zor (Mayadin, Abu Kamal: November 2012); al-Tabqa (11 February 2013) and Raqqa
  // (4 March 2013), the first provincial capital lost by the government.
  OPP('2012-10', '2013-02', [[38.8, 37.1], [38.85, 36.6], [39.5, 36.55], [40.05, 36.6], [40.1, 37.1]]),
  OPP('2012-11', '2013-02', [[40.0, 35.45], [40.3, 35.5], [40.65, 35.25], [41.3, 34.8], [41.3, 34.2], [40.85, 34.3], [40.4, 34.8], [40.0, 35.15]]),
  OPP('2013-03', '2013-12', [
    [38.0, 36.62], [38.8, 36.62], [38.8, 37.1], [40.65, 37.3], [40.65, 36.55], [40.9, 36.75], [41.6, 36.75],
    [42.0, 36.6], [41.3, 35.5], [41.3, 34.2], [40.85, 34.3], [40.3, 34.6], [39.8, 34.95], [39.2, 35.3], [38.6, 35.6],
    [38.2, 35.85], [38.15, 36.0], [38.2, 36.4],
  ]),
  // 2014: Deir ez-Zor's rebels and Nusra, until Abu Kamal (late June) and Mayadin (3 July) went to the Islamic State.
  OPP('2014-01', '2014-05', [[39.6, 35.65], [40.0, 35.7], [40.5, 35.75], [41.0, 35.8], [41.3, 35.6], [41.3, 34.2], [40.85, 34.3], [40.3, 34.6], [39.8, 34.95], [39.55, 35.3]]),
  OPP('2014-06', '2014-06', [
    [39.6, 35.65], [40.0, 35.7], [40.5, 35.75], [41.0, 35.8], [41.3, 35.6], [41.3, 34.8], [40.95, 34.65], [40.7, 34.62], [40.3, 34.7], [39.8, 34.95], [39.55, 35.3],
  ]),

  // The south. 2013: the west of Daraa province along the Yarmouk and the Golan line, and the
  // Lajat and the east of the province; the government kept Daraa's north and the M5 highway.
  OPP('2013-03', '2014-10', [[35.6, 32.6], [35.6, 33.0], [35.95, 33.0], [36.0, 32.92], [36.0, 32.82], [36.08, 32.72], [36.07, 32.6], [36.05, 32.45]]),
  // October–November 2014: Tell al-Harra, Nawa and Sheikh Maskin; Quneitra's countryside from August.
  OPP('2014-11', '2015-12', [[35.6, 32.6], [35.6, 33.4], [35.95, 33.35], [36.05, 33.15], [36.17, 33.02], [36.2, 32.88], [36.1, 32.75], [36.08, 32.6], [36.05, 32.45]]),
  // Sheikh Maskin retaken (26 January 2016). The south fell to the army in July 2018.
  OPP('2016-01', '2018-06', [[35.6, 32.6], [35.6, 33.4], [35.95, 33.35], [36.05, 33.15], [36.12, 32.98], [36.1, 32.85], [36.1, 32.75], [36.08, 32.6], [36.05, 32.45]]),
  OPP('2013-03', '2015-02', [[36.27, 33.15], [36.55, 33.15], [36.62, 32.95], [36.5, 32.8], [36.45, 32.62], [36.3, 32.55], [36.25, 32.62], [36.28, 32.8], [36.3, 32.95]]),
  // March–June 2015: Bosra (25 March), the Nasib crossing (1 April), Brigade 52 (9 June).
  OPP('2015-03', '2018-05', [
    [36.27, 33.15], [36.55, 33.15], [36.62, 32.95], [36.5, 32.8], [36.52, 32.6], [36.6, 32.4], [36.6, 32.25], [36.1, 32.45], [36.15, 32.58],
    [36.25, 32.65], [36.28, 32.8], [36.3, 32.95],
  ]),
  OPP('2018-06', '2018-06', [[36.3, 32.7], [36.5, 32.65], [36.6, 32.4], [36.6, 32.25], [36.1, 32.45], [36.15, 32.58], [36.25, 32.65]]), // the Lajat lost (late June)

  // Around Damascus. Eastern Ghouta (from late 2012); its south (al-Marj) lost in May 2016;
  // stormed February–April 2018, Douma last (surrendered 8–12 April).
  OPP('2012-11', '2016-04', [[36.33, 33.6], [36.38, 33.66], [36.5, 33.65], [36.62, 33.58], [36.6, 33.46], [36.45, 33.45], [36.35, 33.52]]),
  OPP('2016-05', '2018-02', [[36.33, 33.6], [36.38, 33.66], [36.5, 33.64], [36.52, 33.56], [36.45, 33.5], [36.35, 33.52]]),
  OPP('2018-03', '2018-03', [[36.37, 33.54], [36.45, 33.54], [36.45, 33.61], [36.37, 33.61]]),
  // Western Ghouta: Darayya and Moadamiyeh (Darayya surrendered 26 August 2016), then Khan al-Shih (November 2016).
  OPP('2012-11', '2016-07', [[36.08, 33.35], [36.25, 33.42], [36.24, 33.48], [36.12, 33.45]]),
  OPP('2016-08', '2016-11', [[36.05, 33.34], [36.18, 33.36], [36.16, 33.43], [36.05, 33.42]]),
  // Qalamoun: the mountains along the Lebanese border to Yabroud (fell 16 March 2014), then
  // Zabadani, Madaya and Wadi Barada (evacuated early 2017); the eastern Qalamoun hills (to April 2018).
  OPP('2012-07', '2014-02', [[36.0, 33.62], [36.25, 33.68], [36.45, 33.82], [36.62, 33.92], [36.7, 34.02], [36.72, 34.15], [36.5, 34.3], [36.3, 34.05], [36.0, 33.8]]),
  OPP('2014-03', '2017-03', [[36.0, 33.62], [36.25, 33.62], [36.27, 33.78], [36.05, 33.82]]),
  OPP('2013-01', '2018-03', [[36.6, 33.68], [36.85, 33.75], [37.1, 33.88], [37.05, 33.95], [36.75, 33.85], [36.6, 33.76]]),
  // Homs: al-Qusayr (to 5 June 2013), and al-Rastan, Talbiseh and al-Houla (evacuated May 2018).
  OPP('2012-07', '2013-05', [[36.47, 34.42], [36.65, 34.45], [36.65, 34.6], [36.5, 34.6]]),
  OPP('2012-07', '2018-04', [[36.5, 34.85], [36.62, 34.82], [36.8, 34.85], [36.85, 34.98], [36.72, 35.03], [36.55, 34.98]]),
  // The desert round al-Tanf (from 4 March 2016).
  OPP('2016-03', '2024-11', TANF),

  // --- 3. North and East Syria (YPG, then the SDF) ---
  // July 2012: the government withdrew from Kobani, Afrin and the far north-east (19 July on).
  NES('2012-07', '2018-02', AFRIN),
  NES('2012-07', '2014-08', KOBANI),
  NES('2012-07', '2013-06', [[40.55, 37.5], [40.6, 36.8], [41.0, 36.78], [41.4, 36.75], [41.7, 36.68], [42.0, 36.65], ...NE_EAST]),
  // July 2013: Ras al-Ain (17 July), then al-Yarubiyah (26 October).
  NES('2013-07', '2015-01', [[39.95, 37.5], [39.95, 36.75], [40.2, 36.6], [40.6, 36.58], [40.95, 36.72], [41.3, 36.75], [41.6, 36.65], [41.9, 36.55], ...NE_EAST]),
  // The siege of Kobani: the town alone from late September 2014; liberated 26 January 2015.
  NES('2014-09', '2014-12', [[38.3, 36.85], [38.43, 36.85], [38.43, 37.0], [38.3, 37.0]]),
  NES('2015-01', '2015-01', [[38.22, 36.78], [38.5, 36.78], [38.5, 37.0], [38.22, 37.0]]),
  NES('2015-02', '2015-05', KOBANI),
  // February 2015: Tell Hamis and Tell Brak; the Abd al-Aziz hills (May).
  NES('2015-02', '2015-05', [[39.95, 37.5], [39.95, 36.75], [40.2, 36.5], [40.6, 36.45], [40.9, 36.45], [41.2, 36.45], [41.5, 36.45], ...NE_EAST]),
  // June 2015: Tell Abyad (15 June) and Ain Issa join Kobani to the Jazira; Sarrin (July).
  NES('2015-06', '2015-10', [
    [38.0, 37.5], [38.03, 36.85], [38.06, 36.66], [38.15, 36.55], [38.2, 36.45], [38.35, 36.38], [38.6, 36.42], [38.9, 36.35], [39.2, 36.4],
    [39.6, 36.45], [40.0, 36.4], [40.3, 36.4], [40.6, 36.45], [40.9, 36.45], [41.2, 36.45], [41.5, 36.45], ...NE_EAST,
  ]),
  // November 2015: al-Hawl (13 November).
  NES('2015-11', '2016-01', [
    [38.0, 37.5], [38.03, 36.85], [38.06, 36.66], [38.15, 36.55], [38.2, 36.45], [38.35, 36.38], [38.6, 36.42], [38.9, 36.35], [39.2, 36.4],
    [39.6, 36.45], [40.0, 36.4], [40.3, 36.4], [40.6, 36.45], [40.9, 36.45], [41.0, 36.3], [41.6, 36.2], ...NE_EAST,
  ]),
  // February 2016: al-Shaddadi (19 February); the Tishrin dam (December 2015); Tell Rifaat (15 February).
  NES('2016-02', '2016-10', [
    ...NE_WEST, [38.3, 36.33], [38.6, 36.42], [38.9, 36.35], [39.2, 36.4], [39.6, 36.45], [40.0, 36.4], [40.3, 36.35], [40.5, 36.1],
    [40.75, 35.95], [41.0, 36.0], [41.6, 36.0], ...NE_EAST,
  ]),
  NES('2016-02', '2024-11', TELL_RIFAAT),
  // June 2016: across the Euphrates to Manbij (taken 12 August).
  NES('2016-06', '2024-11', MANBIJ),
  // The Raqqa campaign: north of the city (November 2016), west to the Tabqa dam (December–January),
  // east to the Euphrates and south to Deir ez-Zor province's edge (February 2017).
  NES('2016-11', '2016-11', [
    ...NE_WEST, [38.3, 36.33], [38.6, 36.35], [38.65, 36.2], [38.9, 36.1], [39.3, 36.2], [39.6, 36.4], [40.0, 36.4], [40.3, 36.35], [40.5, 36.1],
    [40.75, 35.95], [41.0, 36.0], [41.6, 36.0], ...NE_EAST,
  ]),
  NES('2016-12', '2017-01', [
    ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.6, 35.9], [38.8, 35.98], [39.0, 36.05], [39.3, 36.15], [39.6, 36.35], [40.0, 36.4], [40.3, 36.35],
    [40.5, 36.1], [40.75, 35.95], [41.0, 36.0], [41.6, 36.0], ...NE_EAST,
  ]),
  NES('2017-02', '2017-05', [
    ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.6, 35.9], [38.9, 35.98], [39.0, 36.03], [39.2, 36.0], [39.5, 35.83], [39.9, 35.85], [40.4, 35.75],
    [40.8, 35.75], [41.3, 35.75], ...NE_EAST,
  ]),
  // al-Tabqa: the airbase (26 March 2017), the town and dam (10 May).
  NES('2017-03', '2017-04', [[38.25, 36.0], [38.5, 35.95], [38.6, 35.78], [38.45, 35.72], [38.25, 35.8]]),
  NES('2017-05', '2017-05', [[38.2, 36.0], [38.55, 35.95], [38.95, 35.92], [38.95, 35.85], [38.6, 35.75], [38.25, 35.8]]),
  // June 2017: into Raqqa (6 June; the Islamic State's last quarters are drawn below, to 17 October).
  NES('2017-06', '2024-12', SOUTH_BANK),
  NES('2017-06', '2017-08', [
    ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.55, 35.9], [39.0, 35.92], [39.4, 35.85], [39.7, 35.73], [39.9, 35.85], [40.4, 35.75],
    [40.8, 35.75], [41.3, 35.75], ...NE_EAST,
  ]),
  // September 2017: down the east bank to Deir ez-Zor (Operation Jazira Storm, from 9 September).
  NES('2017-09', '2017-09', [
    ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.55, 35.9], [39.0, 35.92], [39.4, 35.85], [39.7, 35.73], [40.05, 35.4], [40.25, 35.45],
    [40.6, 35.6], [41.3, 35.6], ...NE_EAST,
  ]),
  NES('2017-10', '2017-10', [
    ...NE_WEST, [38.3, 36.2], [38.4, 36.0], [38.55, 35.9], [39.0, 35.92], [39.4, 35.85], [39.7, 35.73], [40.05, 35.42], [40.35, 35.35],
    [40.5, 35.1], [40.65, 35.05], [41.3, 35.3], ...NE_EAST,
  ]),
  // November 2017 on: the east bank down to Baghuz and the Iraqi border (3 December).
  NES('2017-11', '2024-12', NE_FULL),

  // --- 4. Islamic State pockets inside the others ---
  IS('2017-06', '2017-09', [[38.96, 35.93], [39.05, 35.93], [39.05, 35.98], [38.96, 35.98]]), // Raqqa's centre, until 17 October
  IS('2016-05', '2018-07', [[35.7, 32.65], [35.75, 32.85], [35.95, 32.85], [35.98, 32.7], [35.85, 32.65]]), // the Yarmouk basin (Khalid ibn al-Walid Army)
  IS('2017-10', '2018-01', [[37.05, 35.2], [37.35, 35.2], [37.35, 35.45], [37.05, 35.45]]), // the north-east Hama pocket (to February 2018)
  // The Hajin–Baghuz pocket on the east bank: Hajin fell on 14 December 2018, Baghuz on 23 March 2019.
  IS('2017-11', '2017-11', [[40.5, 34.75], [40.55, 34.95], [41.3, 35.2], [41.3, 34.4], [40.95, 34.4], [40.7, 34.5]]),
  IS('2017-12', '2018-11', [[40.55, 34.88], [40.8, 34.78], [40.98, 34.55], [40.93, 34.42], [40.7, 34.5], [40.5, 34.75]]),
  IS('2018-12', '2018-12', [[40.78, 34.62], [40.98, 34.52], [40.93, 34.42], [40.75, 34.5]]),
  IS('2019-01', '2019-02', [[40.86, 34.42], [40.98, 34.42], [40.98, 34.52], [40.86, 34.52]]),

  // --- 5. Turkish-occupied northern Syria ---
  // Euphrates Shield: Jarablus (24 August 2016), the border to Azaz (al-Rai, 4 September), Dabiq
  // (16 October), down to al-Bab (taken 23 February 2017).
  ...TURKEY('2016-08', '2016-08', [[37.85, 36.68], [38.03, 36.66], [38.05, 36.95], [37.85, 36.95]]),
  ...TURKEY('2016-09', '2016-10', [
    [37.0, 36.9], [37.0, 36.66], [37.02, 36.56], [37.12, 36.55], [37.18, 36.48], [37.3, 36.5], [37.5, 36.52], [37.85, 36.62], [38.03, 36.66], [38.05, 36.95],
  ]),
  ...TURKEY('2016-11', '2017-01', [
    [37.0, 36.9], [37.0, 36.66], [37.02, 36.56], [37.12, 36.55], [37.18, 36.48], [37.3, 36.42], [37.45, 36.4], [37.65, 36.45], [37.8, 36.55],
    [37.85, 36.62], [38.03, 36.66], [38.05, 36.95],
  ]),
  ...TURKEY('2017-02', '2024-12', EUPHRATES_SHIELD),
  ...TURKEY('2018-03', '2024-12', AFRIN), // Olive Branch: Afrin taken 18 March 2018
  ...TURKEY('2019-10', '2024-12', PEACE_SPRING),
  // December 2024: the SNA took Tell Rifaat (2 December) and Manbij (9 December).
  ...TURKEY('2024-12', '2024-12', TELL_RIFAAT),
  ...TURKEY('2024-12', '2024-12', MANBIJ),

  // --- 6. Government enclaves ---
  // The Jisr al-Shughur–Ariha–Idlib road, until Idlib (28 March 2015), Jisr al-Shughur (25 April)
  // and Ariha (28 May) fell.
  GOV('2012-07', '2015-02', [[36.25, 35.75], [36.25, 35.86], [36.55, 35.84], [36.6, 35.97], [36.7, 35.97], [36.7, 35.85], [36.62, 35.74], [36.4, 35.73]]),
  GOV('2015-03', '2015-03', [[36.25, 35.75], [36.25, 35.86], [36.55, 35.84], [36.7, 35.85], [36.62, 35.74], [36.4, 35.73]]),
  GOV('2015-04', '2015-04', [[36.5, 35.75], [36.55, 35.84], [36.7, 35.85], [36.62, 35.74]]),
  // Deir ez-Zor's western half and airport, besieged until 5 September 2017.
  GOV('2012-11', '2017-08', [[40.03, 35.27], [40.13, 35.38], [40.25, 35.34], [40.23, 35.22], [40.1, 35.2]]),
  // Hasakah city, until the YPG took it (August 2016).
  GOV('2013-07', '2016-07', [[40.66, 36.44], [40.84, 36.44], [40.84, 36.56], [40.66, 36.56]]),
  // In Iraq: Haditha and the Ain al-Asad base (held throughout), Ramadi and Habbaniyah (Ramadi fell
  // on 17 May 2015 and was retaken on 28 December).
  IRAQ('2014-06', '2016-03', [[42.15, 34.05], [42.45, 34.3], [42.8, 34.0], [42.65, 33.65], [42.3, 33.7]]),
  IRAQ('2014-06', '2015-04', [[43.15, 33.33], [43.6, 33.3], [43.62, 33.42], [43.4, 33.5], [43.15, 33.48]]),
  IRAQ('2015-05', '2015-11', [[43.48, 33.3], [43.65, 33.3], [43.65, 33.42], [43.48, 33.42]]),
  IRAQ('2015-12', '2016-03', [[43.1, 33.28], [43.6, 33.28], [43.62, 33.42], [43.3, 33.52], [43.1, 33.48]]),
]
