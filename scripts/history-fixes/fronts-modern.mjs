// Front lines of the wars of 2000–2024 in Yemen, Somalia, Libya and Ukraine, month by month, in
// scripts/history-fixes.mjs format: [name, from, to, action].
//
// Applied by scripts/build-ohm.mjs after modern.mjs. For each war it first resets what modern.mjs
// drew there in long fixed phases (drops those rows and fills the hole they leave with the country
// itself, `under: true`), then draws each phase as the front stood at the end of its last month.
// One fixed shape per phase, accurate to roughly 20–50 km; a phase changes only where the line
// moved visibly. Names are OHM's ('Yemen', 'Somalia', 'Libya', 'Ukraine', 'Russia'); the renaming of
// countries to their 1999 names happens later, in build-ohm.mjs.
//
// Sides: the Houthis, the Islamic Courts Union, al-Shabaab (with Hizbul Islam, its ally and then
// part of it, 2009–10), Libya's rebels of 2011 (the National Transitional Council), Haftar's side of
// the second Libyan civil war (Libya (Tobruk government)), al-Qaeda in the Arabian Peninsula and the
// Southern Transitional Council are drawn as territories of their own; Russia's occupation of
// Ukraine in Russia's colour (member '(Russia)'), Ukraine's of Kursk in Ukraine's.
//
// Sources: Wikipedia, "Houthi takeover in Yemen", "Yemeni civil war (2014–present)", "Timeline of
// the Yemeni civil war", "Battle of Aden (2015)", "Operation Golden Arrow", "Battle of Mukalla
// (2015)", "Battle of al-Hazm", "Battle of Hodeidah", "Marib offensive (2020–2022)", "Aden clashes
// (August 2019)", "Islamic Courts Union", "War in Somalia (2006–2009)", "Somali Civil War
// (2009–present)", "Battle of Mogadishu (2010–2011)", "Operation Linda Nchi", "Battle of Kismayo
// (2012)", "Operation Eagle", "Operation Indian Ocean", "Operation Juba Corridor", "2022–2023
// Somali offensive", "Libyan civil war (2011)", "Nafusa Mountains campaign", "Battle of Tripoli
// (2011)", "Battle of Sirte (2011)", "Libyan civil war (2014–2020)", "Fezzan campaign (2019)",
// "Western Libya campaign", "Battle of Bakhmut", "Battle of Avdiivka (2023–2024)", "Pokrovsk
// offensive", "2024 Kharkiv offensive", "2024 Kursk offensive", and the campaign maps in them
// (Liveuamap, ISW and Wikipedia's control maps).

// ── Ukraine ──

const UA = ['Ukraine', 2013]
// As in modern.mjs: the Dnipro line, the coast and the east, from Vasylivka round to the north.
const FAR_EAST = [[40.8, 46.6], [40.8, 50.6]]
const SOUTH_COAST = [[31.4, 46.45], [31.4, 46.25], [33.3, 46.25], [33.9, 46.22], [34.9, 46.1], [36.5, 46.45], [38.4, 46.9]]
const DNIPRO = [
  [35.35, 47.47], [35.15, 47.62], [34.6, 47.53], [34.2, 47.3], [33.9, 47.1], [33.45, 46.8], [33.0, 46.66],
  [32.6, 46.62], [32.3, 46.52], [31.6, 46.55],
]
// The front north to south, in sections. Kupiansk–Svatove–Kreminna:
const NORTH_2023 = [[38.6, 50.6], [38.05, 49.95], [38.0, 49.6], [38.05, 49.35], [38.12, 49.05]]
const NORTH_2024 = [[38.6, 50.6], [37.95, 49.95], [37.75, 49.7], [37.9, 49.4], [38.05, 49.1]] // to the Oskil near Kupiansk (Oct–Nov 2024)
// Zaporizhzhia, from Velyka Novosilka west to Vasylivka.
const SOUTH = [[36.9, 47.62], [36.4, 47.5], [35.9, 47.42]]
// Siversk–Bakhmut–Donetsk–Vuhledar, phase by phase.
const MIDDLE = {
  jan2023: [[38.15, 48.85], [38.02, 48.7], [38.06, 48.6], [37.95, 48.35], [37.8, 48.16], [37.68, 48.04], [37.55, 47.95], [37.4, 47.75]], // Soledar (16 January)
  feb2023: [[38.12, 48.85], [38.0, 48.7], [37.98, 48.6], [37.95, 48.45], [37.95, 48.35], [37.8, 48.16], [37.68, 48.04], [37.55, 47.95], [37.4, 47.75]], // Bakhmut half-encircled
  may2023: [[38.12, 48.85], [37.93, 48.6], [37.9, 48.35], [37.8, 48.16], [37.65, 48.04], [37.5, 47.95], [37.4, 47.75]], // Bakhmut (20 May); Marinka (December)
  feb2024: [[38.12, 48.85], [37.93, 48.6], [37.9, 48.35], [37.72, 48.22], [37.63, 48.14], [37.6, 48.04], [37.48, 47.95], [37.4, 47.75]], // Avdiivka (17 February)
  apr2024: [[38.12, 48.85], [37.93, 48.6], [37.9, 48.35], [37.75, 48.3], [37.6, 48.29], [37.55, 48.2], [37.58, 48.06], [37.48, 47.95], [37.4, 47.75]], // Ocheretyne
  may2024: [[38.1, 48.85], [37.92, 48.6], [37.88, 48.36], [37.7, 48.32], [37.52, 48.3], [37.45, 48.2], [37.52, 48.06], [37.48, 47.95], [37.4, 47.75]], // Prohres, Umanske
  aug2024: [[38.08, 48.85], [37.9, 48.6], [37.82, 48.4], [37.6, 48.34], [37.42, 48.3], [37.33, 48.2], [37.42, 48.1], [37.47, 47.98], [37.4, 47.75]], // Niu-York, Novohrodivka: 10 km from Pokrovsk
  sep2024: [[38.07, 48.85], [37.9, 48.6], [37.8, 48.4], [37.55, 48.33], [37.4, 48.3], [37.3, 48.2], [37.35, 48.08], [37.37, 47.97], [37.35, 47.8], [37.4, 47.75]], // Ukrainsk, Hirnyk, Krasnohorivka
  oct2024: [[38.06, 48.85], [37.89, 48.6], [37.79, 48.42], [37.5, 48.32], [37.38, 48.3], [37.27, 48.17], [37.3, 48.05], [37.3, 47.97], [37.2, 47.8], [37.1, 47.77]], // Selydove, Vuhledar (1 October)
  nov2024: [[38.05, 48.85], [37.88, 48.6], [37.78, 48.42], [37.42, 48.3], [37.26, 48.16], [37.22, 48.0], [37.17, 47.9], [37.0, 47.8], [36.95, 47.72]], // round Kurakhove
  dec2024: [[38.05, 48.85], [37.88, 48.6], [37.78, 48.42], [37.4, 48.3], [37.25, 48.15], [37.2, 47.95], [37.12, 47.78], [36.85, 47.75]], // = modern.mjs FRONT_2024
}
const occupied = (north, middle) => [...north, ...middle, ...SOUTH, ...DNIPRO, ...SOUTH_COAST, ...FAR_EAST]
const OCC = { within: UA, member: '(Russia)', wikidata: null }
// The border strip north of Kharkiv taken in the offensive of 10 May 2024: Lyptsi's approaches and
// the north of Vovchansk.
const VOVCHANSK = [[36.15, 50.6], [36.2, 50.38], [36.4, 50.24], [36.6, 50.21], [36.8, 50.25], [36.95, 50.27], [37.15, 50.36], [37.35, 50.45], [37.4, 50.6]]
// Ukraine's hold on Kursk oblast (from 6 August 2024): at its largest in late August, then pared
// back from the west (Snagost, Lyubimovka, Olgovka) until it was little more than Sudzha's district.
// Southern corners lie in Ukraine; the outline is kept inside Russia.
const KURSK = {
  aug: [[34.75, 51.25], [34.88, 51.38], [35.05, 51.45], [35.3, 51.48], [35.52, 51.38], [35.65, 51.22], [35.6, 51.0], [34.75, 50.95]],
  sep: [[34.92, 51.22], [34.98, 51.38], [35.12, 51.45], [35.3, 51.47], [35.5, 51.37], [35.62, 51.22], [35.6, 51.0], [34.92, 50.95]],
  oct: [[35.02, 51.2], [35.06, 51.36], [35.2, 51.43], [35.35, 51.43], [35.5, 51.34], [35.6, 51.2], [35.55, 51.0], [35.02, 50.95]],
  nov: [[35.07, 51.18], [35.1, 51.33], [35.25, 51.4], [35.4, 51.38], [35.5, 51.28], [35.56, 51.15], [35.5, 51.0], [35.07, 50.95]],
  dec: [[35.1, 51.16], [35.13, 51.3], [35.25, 51.37], [35.4, 51.33], [35.48, 51.24], [35.52, 51.12], [35.45, 50.98], [35.1, 50.95]],
}
const KURSK_AS = { within: ['Russia', 2020], member: '(Ukraine)', wikidata: null }

// ── Yemen ──

const YE = ['Yemen', 2010]
const YEMEN_BOX = [[41.5, 11.5], [55, 11.5], [55, 19.5], [41.5, 19.5]]
// The Houthis' area, as a ring: west from the sea north of Midi up to the Saudi border, east along it,
// down the eastern front (al-Jawf, Marib), west along the southern front, and out to sea on the Red
// Sea coast. Pieces:
const TOP = (east) => [[41.5, 16.3], [41.5, 18.2], [east, 18.2]] // with Midi (lost January 2016)
const TOP_NO_MIDI = (east) => [[41.5, 16.1], [42.95, 16.2], [43.05, 16.6], [43.0, 18.2], [east, 18.2]]
// Eastern fronts.
const EAST_2014 = [[44.9, 16.6], [44.6, 16.0], [44.7, 15.5], [44.75, 15.0]] // short of al-Hazm and Marib
const EAST_2015 = [[45.4, 16.5], [45.0, 16.0], [45.05, 15.55], [45.2, 15.3]] // al-Hazm (June 2015), Sirwah
const EAST_2016 = [[44.9, 16.6], [44.6, 16.3], [44.55, 15.8], [44.6, 15.45], [44.95, 15.45], [45.15, 15.3]] // al-Hazm and Nihm lost
const EAST_2020_NIHM = [[44.9, 16.6], [44.6, 16.3], [44.75, 15.75], [45.0, 15.5], [45.15, 15.3]] // Nihm retaken (January 2020)
const EAST_2020 = [[45.6, 16.4], [45.1, 15.9], [45.05, 15.5], [45.15, 15.3]] // al-Hazm (1 March 2020) and al-Jawf
const EAST_2021 = [[45.6, 16.4], [45.3, 15.8], [45.2, 15.5], [45.15, 15.3]] // Raghwan, Sirwah: Marib's western edge
// Southern fronts, east to west, ending on the coast (then out to sea).
const SOUTH_2014 = [[45.0, 14.6], [45.1, 14.3], [44.8, 14.1], [44.4, 13.85], [44.05, 13.85], [43.7, 13.9], [43.4, 13.75], [43.2, 13.7]] // Ibb, Dhamar, Rada'a; Taiz not yet
const SOUTH_MAR_2015 = [[45.0, 14.6], [45.4, 14.4], [45.8, 14.2], [45.8, 13.85], [45.5, 13.6], [45.2, 13.3], [45.12, 13.0], [45.05, 12.85], [44.9, 12.6], [44.5, 12.35], [43.3, 12.3]] // Taiz, Lahij, al-Anad, Aden's airport, Bab al-Mandab
const SOUTH_APR_2015 = [[45.4, 15.05], [45.9, 14.95], [46.4, 14.85], [47.0, 14.7], [47.05, 14.35], [46.4, 14.0], [45.95, 13.6], [45.7, 13.3], [45.65, 12.6], [44.9, 12.35], [43.3, 12.3]] // Aden, Zinjibar, Ataq (9 April)
const SOUTH_JUL_2015 = [[45.4, 15.05], [45.9, 14.95], [46.4, 14.85], [47.0, 14.7], [47.05, 14.35], [46.4, 14.0], [45.95, 13.6], [45.7, 13.3], [45.65, 12.6], [45.3, 13.05], [45.15, 13.05], [45.0, 13.1], [44.8, 13.0], [44.7, 12.75], [44.6, 12.3], [43.3, 12.3]] // Aden retaken (17–21 July)
const SOUTH_AUG_2015 = [ // al-Anad, Lahij, Zinjibar, Ataq retaken; Bayhan, al-Bayda, Taiz, the strait still held
  [45.4, 15.15], [45.6, 15.05], [45.95, 14.95], [46.1, 14.7], [45.85, 14.5], [45.7, 14.2], [45.75, 13.9], [45.3, 13.85], [44.95, 13.75],
  [44.75, 13.8], [44.5, 13.55], [44.2, 13.45], [44.0, 13.4], [43.7, 13.25], [43.6, 12.95], [43.5, 12.6], [43.3, 12.4],
]
const SOUTH_OCT_2015 = [ // Bab al-Mandab, Dhubab and Perim retaken (1–6 October)
  [45.4, 15.15], [45.6, 15.05], [45.95, 14.95], [46.1, 14.7], [45.85, 14.5], [45.7, 14.2], [45.75, 13.9], [45.3, 13.85], [44.95, 13.75],
  [44.75, 13.8], [44.5, 13.55], [44.2, 13.45], [44.0, 13.4], [43.7, 13.25], [43.55, 13.05], [43.4, 13.05], [43.1, 13.0],
]
const SOUTH_2016 = [ // the same, from Sirwah
  [45.2, 15.1], [45.4, 15.05], [45.95, 14.95], [46.1, 14.7], [45.85, 14.5], [45.7, 14.2], [45.75, 13.9], [45.3, 13.85], [44.95, 13.75],
  [44.75, 13.8], [44.5, 13.55], [44.2, 13.45], [44.0, 13.4], [43.7, 13.25], [43.55, 13.05], [43.4, 13.05], [43.1, 13.0],
]
const INLAND = [[45.75, 13.9], [45.3, 13.85], [44.95, 13.75], [44.75, 13.8], [44.5, 13.55], [44.2, 13.45], [44.0, 13.4]] // al-Bayda to Taiz
const SHABWA_2017 = [[45.2, 15.1], [45.4, 15.05], [45.95, 14.95], [46.1, 14.7], [45.85, 14.5], [45.7, 14.2]] // Bayhan, Usaylan, until December 2017
const HARIB = [[45.2, 15.0], [45.35, 14.85], [45.55, 14.6], [45.7, 14.2]] // Bayhan and Harib lost (December 2017)
const SHABWA_2021 = [[45.3, 15.15], [45.5, 15.05], [45.95, 15.0], [46.1, 14.7], [45.85, 14.45], [45.7, 14.2]] // Harib, Bayhan, Usaylan, al-Abdiyah (Sept–Oct 2021)
const ABDIYAH = [[45.3, 15.15], [45.4, 14.95], [45.55, 14.6], [45.7, 14.2]] // Shabwa retaken (January 2022); al-Abdiyah kept
const MOKHA_2017 = [[43.7, 13.35], [43.55, 13.45], [43.3, 13.5], [43.0, 13.5]] // Mokha (February 2017)
const KHOKHA_2017 = [[43.7, 13.35], [43.6, 13.65], [43.5, 13.85], [43.3, 13.87], [43.0, 13.87]] // al-Khawkhah (7 December 2017)
const HODEIDAH_2018 = [[43.7, 13.35], [43.6, 13.65], [43.45, 13.95], [43.3, 14.15], [43.18, 14.4], [43.12, 14.6], [43.05, 14.75], [42.9, 14.8], [42.7, 14.8]] // to Hodeidah's southern edge (June 2018)
const houthi = (top, ...rest) => { const ring = [...top, ...rest.flat()]; return [...ring, [41.9, ring.at(-1)[1]]] } // closed out at sea
const HOUTHI = { within: YE, member: '', wikidata: null, sea: true }
// The Southern Transitional Council: Aden (taken from the government 10 August 2019), Lahij, al-Dhale
// and western Abyan up to the front before Shuqra. It kept them after the Riyadh agreement and the
// unity cabinet (December 2020), and its chairman joined the Presidential Leadership Council (April
// 2022), so it has run the south itself since. Socotra from 20 June 2020. In August 2022 its forces
// and their allies (the Giants Brigades, the Shabwa Defence Forces) drove Islah's units out of Ataq
// and took Shabwa, then the rest of Abyan (Operation Arrows of the East). Hadramawt and al-Mahra
// came only in December 2025. The Houthi lines are drawn over these (the Dhale and Bayda fronts).
const STC = [
  [43.9, 12.4], [43.9, 13.1], [44.2, 13.4], [44.55, 13.55], [44.6, 13.95], [44.95, 13.85], [45.1, 13.5], [45.4, 13.45],
  [45.6, 13.3], [45.65, 12.6],
]
const STC_2022 = [
  [43.9, 12.4], [43.9, 13.1], [44.2, 13.4], [44.55, 13.55], [44.6, 13.95], [44.95, 13.85], [45.3, 13.95], [45.7, 14.1],
  [45.6, 14.5], [45.45, 15.0], [45.6, 15.3], [46.5, 15.5], [47.3, 15.3], [47.6, 14.9], [48.0, 14.5], [48.45, 14.1],
  [48.45, 13.3], [45.65, 12.6],
]
const SOCOTRA = [[51.0, 11.4], [55.3, 11.4], [55.3, 13.4], [51.0, 13.4]] // the archipelago, Abd al-Kuri included
// Al-Qaeda in the Arabian Peninsula: Mukalla and the Hadramawt coast (2 April 2015 – 24 April 2016);
// Zinjibar and Jaar in Abyan (2 December 2015 – August 2016).
const MUKALLA = [[48.6, 13.9], [48.65, 14.4], [48.9, 14.75], [49.3, 14.95], [49.9, 15.05], [50.1, 14.85], [50.1, 14.5]]
const ABYAN = [[45.15, 12.95], [45.2, 13.35], [45.5, 13.42], [45.68, 13.25], [45.65, 12.9]]

// ── Somalia ──

const SO = ['Somalia', 2005]
const SOMALIA_BOX = [[40.5, -2.5], [52, -2.5], [52, 12.5], [40.5, 12.5]]
const SOM = { within: SO, member: '', wikidata: null, sea: true }
// The Islamic Courts Union, 1–5 June 2006 (Mogadishu) to the Ethiopian intervention (Mogadishu 28
// December; Kismayo 1 January 2007).
const ICU = {
  jun: [[44.0, 0.8], [44.2, 1.4], [44.3, 2.0], [44.8, 2.8], [45.0, 3.3], [45.6, 3.6], [46.0, 3.3], [46.6, 2.7], [46.0, 1.8]], // Mogadishu, Jowhar, the Shabelle
  aug: [[43.6, 0.2], [43.9, 1.2], [44.2, 2.0], [44.6, 3.0], [44.6, 4.0], [45.2, 4.9], [46.3, 4.9], [47.0, 4.7], [47.9, 4.9], [48.4, 4.6], [46.5, 2.0]], // Beledweyne, Harardhere, Barawe
  sep: [[41.0, -1.7], [41.0, 2.0], [42.3, 2.3], [43.2, 2.4], [43.9, 2.9], [44.2, 3.8], [45.2, 4.9], [46.3, 4.9], [47.4, 4.9], [47.9, 4.9], [48.5, 4.4], [43.0, -2.2]], // Kismayo (24 September)
  dec: [[41.0, -1.7], [41.0, 0.2], [41.8, 0.6], [42.5, 0.45], [42.9, 0.0], [43.2, -0.6], [43.0, -2.2]], // Lower Juba only, end of December
}
// Al-Shabaab's south, as rings: west edge (Kenya), north edge, Indian Ocean coast (with the
// government's Mogadishu as a notch in it). Points on the Kenyan and Ethiopian borders are drawn
// past them; the outline is kept inside Somalia.
const MOG_2009 = [[45.45, 2.02], [45.4, 2.12], [45.28, 2.1], [45.24, 1.98]] // the government's few districts of Mogadishu
const MOG_2011 = [[45.5, 2.05], [45.42, 2.2], [45.25, 2.15], [45.15, 1.97]] // all of Mogadishu (6 August 2011)
const MOG_2012 = [[45.55, 2.1], [45.45, 2.45], [45.25, 2.4], [45.05, 2.2], [44.95, 1.95], [44.98, 1.83]] // Afgoye (25 May), Balad (June)
const MERCA_2012 = [[45.55, 2.1], [45.45, 2.45], [45.25, 2.4], [45.05, 2.2], [44.95, 2.0], [44.75, 1.85], [44.65, 1.6]] // Merca (27 August)
const WANLA_2012 = [[45.55, 2.1], [45.45, 2.45], [45.25, 2.45], [44.95, 2.75], [44.8, 2.65], [44.85, 2.3], [44.75, 1.85], [44.65, 1.6]] // Wanlaweyn (October)
const JOWHAR_2012 = [[45.65, 2.2], [45.65, 2.95], [45.4, 3.0], [45.1, 2.85], [44.85, 2.85], [44.8, 2.3], [44.75, 1.85], [44.65, 1.6]] // Jowhar (8 December)
const QORYOLEY_2014 = [[45.65, 2.2], [45.65, 2.95], [45.4, 3.0], [45.1, 2.85], [44.8, 2.85], [44.6, 2.2], [44.45, 1.8], [44.4, 1.4]] // Qoryoley (22 March 2014)
const BARAWE_2014 = [[46.0, 2.4], [45.9, 2.95], [45.4, 3.05], [45.1, 2.85], [44.8, 2.85], [44.6, 2.2], [44.2, 1.8], [43.95, 1.3], [43.8, 0.9]] // Adale, Kurtunwarey, Bulo Mareer (Aug.), Barawe (5 October 2014)
const BARAWE_2014_AUG = [[46.0, 2.4], [45.9, 2.95], [45.4, 3.05], [45.1, 2.85], [44.8, 2.85], [44.6, 2.2], [44.25, 1.75], [44.1, 1.35], [44.0, 1.0]]
const ADANYABAAL_2022 = [[45.9, 2.4], [46.0, 2.95], [45.4, 3.05], [45.1, 2.85], [44.8, 2.85], [44.6, 2.2], [44.2, 1.8], [43.95, 1.3], [43.8, 0.9]]
// Western edges (south to north).
const W_KENYA = [[41.0, -1.7], [41.0, 2.8]]
const W_KENYA_2011 = [[42.0, -1.35], [41.45, -0.9], [41.35, 0.0], [41.4, 1.0], [41.0, 1.4], [41.0, 2.8]] // Kenya's Linda Nchi: Ras Kamboni, Dhobley (October 2011)
const W_AFMADOW = [[42.0, -1.35], [41.45, -0.9], [41.5, 0.0], [42.25, 0.6], [41.8, 1.0], [41.0, 1.4], [41.0, 2.8]] // Afmadow (31 May 2012)
const W_KISMAYO = [[42.75, -0.5], [42.55, -0.2], [42.35, 0.2], [42.3, 0.6], [41.8, 1.0], [41.0, 1.4], [41.0, 2.8]] // Kismayo (28–29 September 2012)
// North edges (west to east), for the peak.
const N_PEAK = [[41.9, 3.9], [42.8, 4.25], [43.9, 4.6], [45.2, 4.9], [46.3, 4.9], [47.0, 4.4], [48.0, 3.0]]
const N_BELET = [[41.9, 3.9], [42.8, 4.25], [43.9, 4.6], [44.6, 4.4], [45.0, 4.3], [45.5, 4.4], [45.8, 4.6], [46.3, 4.9], [47.0, 4.7], [47.9, 4.8], [48.2, 4.2]] // Beledweyne (31 December 2011)
const N_BAIDOA = [[41.0, 2.8], [41.5, 3.0], [42.3, 3.2], [43.0, 3.0], [43.35, 2.75], [43.9, 2.7], [44.2, 3.2], [44.3, 3.8], [44.6, 4.3], [45.0, 4.3], [45.5, 4.4], [45.8, 4.6], [46.3, 4.9], [47.0, 4.7], [47.9, 4.8], [48.2, 4.2]] // Baidoa (22 February 2012), Hudur, Gedo's north
const N_EAGLE = [[41.0, 2.4], [42.3, 2.6], [43.0, 2.7], [43.35, 2.6], [43.9, 2.6], [44.25, 3.1], [44.45, 3.7], [44.75, 3.9], [45.3, 3.5], [45.75, 3.6], [46.1, 4.1], [46.5, 4.2], [47.1, 4.3], [47.9, 4.8], [48.2, 4.2]] // Operation Eagle: El Bur, Bulo Burte, Wajid, Burdhubo (March 2014)
const N_INDIAN = [[41.0, 2.4], [42.3, 2.6], [43.0, 2.7], [43.35, 2.6], [43.9, 2.6], [44.25, 3.1], [44.4, 3.5], [44.75, 3.75], [45.3, 3.5], [45.75, 3.6], [46.1, 4.1], [46.5, 4.2], [47.1, 4.3], [47.9, 4.8], [48.2, 4.2]] // Tiyeglow (August 2014)
const N_JUBA = [[41.0, 2.0], [41.9, 1.9], [42.15, 2.1], [42.6, 2.15], [43.0, 2.25], [43.35, 2.5], [43.9, 2.6], [44.25, 3.1], [44.4, 3.5], [44.75, 3.75], [45.3, 3.5], [45.75, 3.6], [46.1, 4.1], [46.5, 4.2], [47.1, 4.3], [47.9, 4.8], [48.2, 4.2]] // Bardhere, Dinsoor (22 July 2015)
const N_2016 = [[41.0, 2.0], [41.9, 1.9], [42.15, 2.1], [42.6, 2.15], [43.0, 2.25], [43.35, 2.5], [43.9, 2.6], [44.3, 3.2], [44.5, 3.8], [45.0, 4.1], [45.4, 3.8], [45.75, 3.75], [46.1, 4.4], [46.6, 4.85], [47.1, 4.6], [47.9, 4.8], [48.2, 4.2]] // El Bur, Moqokori, Tiyeglow, Halgan regained (2016)
const N_HIIRAAN = [[41.0, 2.0], [41.9, 1.9], [42.15, 2.1], [42.6, 2.15], [43.0, 2.25], [43.35, 2.5], [43.9, 2.6], [44.3, 3.2], [44.5, 3.6], [44.9, 3.5], [45.4, 3.4], [45.85, 3.45], [46.2, 4.0], [46.6, 4.6], [47.1, 4.5], [47.9, 4.8], [48.2, 4.2]] // Hiiraan and Middle Shabelle (Aug.–Dec. 2022)
const N_GALMUDUG = [[41.0, 2.0], [41.9, 1.9], [42.15, 2.1], [42.6, 2.15], [43.0, 2.25], [43.35, 2.5], [43.9, 2.6], [44.3, 3.2], [44.5, 3.6], [44.9, 3.5], [45.4, 3.4], [45.85, 3.45], [46.2, 4.0], [46.55, 4.45], [46.9, 4.3], [47.0, 3.7]] // Harardhere, El Dheer, Galcad (January 2023)
// South-west closure: out to sea off Lower Juba.
const SEA_SW = [[43.0, -2.2]]
const SEA_SW_2012 = [[43.2, -0.9], [42.75, -0.5]] // (with W_KISMAYO, which starts on the coast)
// The notch is opened out to sea, so Mogadishu's waters stay the government's.
const shabaab = (west, north, mog, seaSW = SEA_SW) => [...west, ...north, [mog[0][0] + 0.45, mog[0][1] - 0.3], ...mog, [mog.at(-1)[0] - 0.1, mog.at(-1)[1] - 0.45], ...seaSW]

// ── Libya ──

const LY = ['Libya', 2010]
const LIBYA_BOX = [[9.0, 18.5], [25.5, 18.5], [25.5, 33.5], [9.0, 33.5]]
const NTC = { within: LY, member: '', wikidata: null, sea: true }
// 2011: the rebel east (Cyrenaica, Kufra), Misrata, Zawiya and the Nafusa mountains.
const EAST = (front) => [[front, 31.5], [front, 30.0], [front + 0.6, 28.5], [21.0, 26.0], [21.5, 23.0], [22.5, 20.0], [25.5, 19.0], [25.5, 33.5], [front, 33.5]]
const MISRATA = [[14.95, 32.75], [14.95, 32.25], [15.15, 32.2], [15.35, 32.3], [15.4, 32.75]]
const MISRATA_MAY = [[14.8, 32.75], [14.85, 32.25], [15.1, 32.12], [15.35, 32.2], [15.45, 32.5]]
const MISRATA_JUL = [[14.6, 32.75], [14.7, 32.3], [15.0, 32.05], [15.35, 32.05], [15.5, 32.5]] // to Zliten and Tawergha's edge
const ZAWIYA = [[12.55, 33.05], [12.55, 32.6], [12.9, 32.6], [12.9, 33.05]] // Zawiya, until Gaddafi retook it (10 March)
const NAFUSA_FEB = [[11.7, 32.0], [12.5, 32.1], [12.4, 31.8], [11.6, 31.75]] // Zintan, Jadu
const NAFUSA_MAR = [[10.7, 31.95], [11.3, 31.95], [12.0, 32.05], [12.4, 32.05], [12.4, 31.8], [11.3, 31.7], [10.8, 31.75]] // and Nalut
const NAFUSA_APR = [[10.2, 32.1], [11.3, 32.0], [12.0, 32.08], [12.45, 32.05], [12.4, 31.75], [11.3, 31.6], [10.2, 31.6]] // Wazin crossing (21 April)
const NAFUSA_JUN = [[10.2, 32.3], [11.2, 32.1], [12.0, 32.2], [12.7, 32.25], [12.9, 32.1], [12.8, 31.75], [12.2, 31.5], [11.2, 31.45], [10.2, 31.45]] // Yafran, Kikla, Bir al-Ghanam
// Gaddafi's side once Tripoli fell (late August): Sirte and the coast from Bin Jawad to Abu Grain,
// Bani Walid, al-Jufra and the Fezzan; in September (Sabha, 21 September) only Sirte and Bani Walid.
const LOYAL_AUG = [
  [15.45, 33.6], [15.45, 32.0], [15.0, 31.55], [14.4, 31.95], [13.7, 31.95], [13.5, 31.5], [13.8, 30.5], [13.0, 29.0], [11.5, 28.0], [10.0, 26.5],
  [9.5, 25.0], [10.0, 24.0], [11.5, 23.0], [14.0, 22.5], [16.0, 23.0], [17.5, 25.5], [18.0, 28.0], [18.3, 30.2], [18.1, 31.5], [18.1, 33.6],
]
const LOYAL_SIRTE = [[16.15, 33.6], [16.15, 31.0], [16.6, 30.85], [17.15, 30.95], [17.15, 33.6]]
const LOYAL_BANI_WALID = [[13.75, 31.95], [14.25, 31.95], [14.25, 31.55], [13.75, 31.55]]
const LIBYA_AS = { within: LY, member: '', wikidata: 'Q1016', sea: true }
// 2014–2021: Haftar's side (the House of Representatives in Tobruk and the LNA), as rings from the
// coast on the Gulf of Sidra, round the west and south, to Egypt.
const TOBRUK = { within: LY, member: '', wikidata: null, sea: true }
const SOUTH_EAST = [[16.0, 22.8], [24.0, 19.0], [25.5, 19.0], [25.5, 33.5]]
const FEZZAN = [[11.5, 30.6], [10.0, 30.3], [10.0, 29.5], [9.0, 29.0], [9.0, 24.0], [11.9, 23.0], [14.2, 22.0], ...SOUTH_EAST]
const T_2014 = [[18.4, 33.0], [18.4, 30.7], [18.0, 30.3], [18.0, 27.0], [19.0, 22.5], [20.0, 21.0], [25.2, 19.0], [25.5, 19.0], [25.5, 33.5]] // the east, with the oil crescent
const T_2017 = [[17.5, 33.0], [17.4, 30.6], [16.6, 30.0], [15.6, 29.6], [15.2, 29.0], [14.3, 27.9], [13.9, 27.6], [14.7, 27.2], [16.0, 26.2], [17.0, 25.0], [18.0, 23.5], [19.0, 22.5], [20.0, 21.0], [25.2, 19.0], [25.5, 19.0], [25.5, 33.5]] // al-Jufra, Brak (May–June 2017)
const T_JAN_2019 = [[17.5, 33.0], [17.4, 30.6], [16.6, 30.0], [15.6, 29.6], [14.8, 29.3], [13.8, 28.5], [13.0, 27.6], [12.8, 26.5], [13.2, 25.5], [14.2, 25.0], [14.2, 22.0], ...SOUTH_EAST] // Sabha (16–19 January 2019)
const T_FEB_2019 = [[17.5, 33.0], [17.4, 30.6], [16.6, 30.0], [15.6, 29.6], [14.5, 29.8], [13.0, 30.5], ...FEZZAN] // the whole Fezzan (February)
// The Tripoli offensive (from 4 April 2019): Gharyan (till 26 June), Tarhuna, the southern suburbs.
const TRIPOLI_GHARYAN = [[14.5, 29.8], [13.95, 30.4], [13.95, 31.6], [14.0, 32.25], [13.75, 32.6], [13.45, 32.74], [13.2, 32.77], [13.0, 32.74], [12.85, 32.55], [12.85, 32.0], [12.9, 30.6], [11.5, 30.6]]
const TRIPOLI = [[14.5, 29.8], [13.95, 30.4], [13.95, 31.6], [14.0, 32.25], [13.75, 32.6], [13.45, 32.74], [13.2, 32.77], [13.05, 32.72], [13.1, 32.45], [13.35, 32.2], [13.5, 31.8], [13.5, 31.0], [13.0, 30.5], [11.5, 30.6]]
const T_TRIPOLI = (coast, front) => [...coast, [15.6, 29.6], ...front, ...FEZZAN.slice(1)]
const COAST_2019 = [[17.5, 33.0], [17.4, 30.6], [16.6, 30.0]] // Sirte the GNA's
const COAST_2020 = [[15.75, 33.0], [15.75, 30.6]] // Sirte the LNA's (6 January 2020), to Abu Grain's approaches
// The LNA's west: Sabratha, Surman and al-Ajaylat (lost 13–14 April 2020) and al-Watiya, Badr and Tiji (18–19 May).
const WEST_COAST = [[12.2, 33.05], [12.63, 33.05], [12.63, 32.6], [12.3, 32.5], [12.0, 32.25], [11.6, 31.95], [11.25, 31.95], [11.3, 32.3], [11.75, 32.55], [12.2, 32.8]]
const WATIYA = [[12.25, 32.6], [12.0, 32.3], [11.6, 31.95], [11.25, 31.95], [11.3, 32.3], [11.75, 32.55], [12.05, 32.65]]
// The Sirte–Jufra line, from June 2020.
const T_2020 = [[16.2, 33.0], [16.2, 30.7], [15.7, 30.1], [15.5, 30.5], [14.5, 29.8], [13.0, 30.5], ...FEZZAN]

export default [
  // ══ Ukraine, 2023–2024 ══
  // Reset: modern.mjs's yearly lines and its Kursk outline go; the hole is Ukraine's (Russia's) again.
  ['Ukraine', 2023, 2024, { within: UA, under: true, member: '', wikidata: 'Q212', draw: [[30, 44], [41, 44], [41, 53], [30, 53]] }],
  ['Russia', '2024-08', 2024, { within: ['Russia', 2020], under: true, member: '', wikidata: 'Q159', draw: [[34, 50.5], [36.5, 50.5], [36.5, 52], [34, 52]] }],
  ['Russian-occupied Ukraine', '2023-01', '2023-01', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.jan2023) }],
  ['Russian-occupied Ukraine', '2023-02', '2023-04', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.feb2023) }],
  ['Russian-occupied Ukraine', '2023-05', '2024-01', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.may2023) }],
  ['Russian-occupied Ukraine', '2024-02', '2024-03', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.feb2024) }],
  ['Russian-occupied Ukraine', '2024-04', '2024-04', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.apr2024) }],
  ['Russian-occupied Ukraine', '2024-05', '2024-07', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.may2024) }],
  ['Russian-occupied Ukraine', '2024-08', '2024-08', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.aug2024) }],
  ['Russian-occupied Ukraine', '2024-09', '2024-09', { ...OCC, draw: occupied(NORTH_2023, MIDDLE.sep2024) }],
  ['Russian-occupied Ukraine', '2024-10', '2024-10', { ...OCC, draw: occupied(NORTH_2024, MIDDLE.oct2024) }],
  ['Russian-occupied Ukraine', '2024-11', '2024-11', { ...OCC, draw: occupied(NORTH_2024, MIDDLE.nov2024) }],
  ['Russian-occupied Ukraine', '2024-12', '2024-12', { ...OCC, draw: occupied(NORTH_2024, MIDDLE.dec2024) }],
  ['Russian-occupied Ukraine', '2024-05', 2024, { ...OCC, draw: VOVCHANSK }],
  ['Ukrainian-occupied Kursk', '2024-08', '2024-08', { ...KURSK_AS, draw: KURSK.aug }],
  ['Ukrainian-occupied Kursk', '2024-09', '2024-09', { ...KURSK_AS, draw: KURSK.sep }],
  ['Ukrainian-occupied Kursk', '2024-10', '2024-10', { ...KURSK_AS, draw: KURSK.oct }],
  ['Ukrainian-occupied Kursk', '2024-11', '2024-11', { ...KURSK_AS, draw: KURSK.nov }],
  ['Ukrainian-occupied Kursk', '2024-12', '2024-12', { ...KURSK_AS, draw: KURSK.dec }],

  // ══ Yemen, 2011–2024 ══
  ['Yemen', '2014-09', 2024, { within: YE, under: true, member: '', wikidata: 'Q805', draw: YEMEN_BOX }],
  // The Southern Transitional Council and al-Qaeda first; the Houthi lines are drawn over them.
  ['Southern Transitional Council', '2019-08', '2022-07', { ...HOUTHI, draw: STC }],
  ['Southern Transitional Council', '2022-08', 2024, { ...HOUTHI, draw: STC_2022 }],
  ['Southern Transitional Council', '2020-06', 2024, { ...HOUTHI, draw: SOCOTRA }],
  ['Al-Qaeda in the Arabian Peninsula', '2015-04', '2016-03', { ...HOUTHI, draw: MUKALLA }],
  ['Al-Qaeda in the Arabian Peninsula', '2015-12', '2016-07', { ...HOUTHI, draw: ABYAN }],
  // Sa'dah, held by the Houthis since March 2011; Amran (8 July 2014); Sanaa (21 September 2014).
  ['Houthi-held Yemen', '2011-03', '2014-06', { ...HOUTHI, draw: [[43.15, 17.0], [43.2, 18.2], [44.9, 18.2], [44.9, 16.6], [44.3, 16.4], [43.7, 16.35], [43.35, 16.6]] }],
  ['Houthi-held Yemen', '2014-07', '2014-08', { ...HOUTHI, draw: [[42.9, 16.6], [42.9, 18.2], [44.9, 18.2], [44.9, 16.6], [44.5, 16.0], [44.3, 15.6], [44.0, 15.5], [43.7, 15.6], [43.4, 15.95], [43.1, 16.2]] }],
  ['Houthi-held Yemen', '2014-09', '2014-09', { ...HOUTHI, draw: [[41.5, 16.2], [41.5, 18.2], [44.9, 18.2], [44.9, 16.6], [44.6, 16.0], [44.7, 15.5], [44.65, 15.1], [44.3, 14.9], [44.0, 15.0], [43.6, 15.2], [43.3, 15.5], [42.95, 15.7], [42.6, 15.7], [41.5, 15.7]] }],
  // Hodeidah (14 October), Dhamar, Ibb, Rada'a (October 2014).
  ['Houthi-held Yemen', '2014-10', '2015-02', { ...HOUTHI, draw: houthi(TOP(44.9), EAST_2014, SOUTH_2014) }],
  // South to Taiz (22 March), Mokha, al-Anad (25 March) and Aden; Zinjibar and Ataq (April).
  ['Houthi-held Yemen', '2015-03', '2015-03', { ...HOUTHI, draw: houthi(TOP(44.9), EAST_2014, SOUTH_MAR_2015) }],
  ['Houthi-held Yemen', '2015-04', '2015-05', { ...HOUTHI, draw: houthi(TOP(44.9), EAST_2014.slice(0, 3), [[45.1, 15.3]], SOUTH_APR_2015) }],
  ['Houthi-held Yemen', '2015-06', '2015-06', { ...HOUTHI, draw: houthi(TOP(45.4), EAST_2015, SOUTH_APR_2015) }],
  // Operation Golden Arrow: Aden (17–21 July), then al-Anad (4 August), Zinjibar, Ataq (August).
  ['Houthi-held Yemen', '2015-07', '2015-07', { ...HOUTHI, draw: houthi(TOP(45.4), EAST_2015, SOUTH_JUL_2015) }],
  ['Houthi-held Yemen', '2015-08', '2015-09', { ...HOUTHI, draw: houthi(TOP(45.4), EAST_2015, SOUTH_AUG_2015) }],
  ['Houthi-held Yemen', '2015-10', '2015-11', { ...HOUTHI, draw: houthi(TOP(45.4), EAST_2015, SOUTH_OCT_2015) }],
  // al-Hazm (18 December 2015), Midi (January 2016), Nihm (February 2016).
  ['Houthi-held Yemen', '2015-12', '2017-01', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(44.9), EAST_2016, SOUTH_2016) }],
  // The Red Sea coast: Mokha (February 2017), al-Khawkhah and Shabwa's Bayhan (December 2017),
  // Hodeidah's southern edge (June 2018; frozen by the Stockholm agreement of December 2018).
  ['Houthi-held Yemen', '2017-02', '2017-11', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(44.9), EAST_2016, SHABWA_2017, INLAND, MOKHA_2017) }],
  ['Houthi-held Yemen', '2017-12', '2018-05', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(44.9), EAST_2016, HARIB, INLAND, KHOKHA_2017) }],
  ['Houthi-held Yemen', '2018-06', '2019-12', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(44.9), EAST_2016, HARIB, INLAND, HODEIDAH_2018) }],
  // Nihm (January 2020), al-Hazm and al-Jawf (1 March 2020), the Marib offensive (from February 2021).
  ['Houthi-held Yemen', '2020-01', '2020-02', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(44.9), EAST_2020_NIHM, HARIB, INLAND, HODEIDAH_2018) }],
  ['Houthi-held Yemen', '2020-03', '2021-01', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(45.6), EAST_2020, HARIB, INLAND, HODEIDAH_2018) }],
  ['Houthi-held Yemen', '2021-02', '2021-08', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(45.6), EAST_2021, HARIB, INLAND, HODEIDAH_2018) }],
  // Harib, Bayhan, Usaylan (September 2021), al-Abdiyah (October); the coalition's forces leave
  // Hodeidah's south for al-Khawkhah (12–13 November); Shabwa retaken by the Giants Brigades
  // (January 2022). The lines have held since the truce of April 2022.
  ['Houthi-held Yemen', '2021-09', '2021-10', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(45.6), EAST_2021, SHABWA_2021, INLAND, HODEIDAH_2018) }],
  ['Houthi-held Yemen', '2021-11', '2021-12', { ...HOUTHI, draw: houthi(TOP_NO_MIDI(45.6), EAST_2021, SHABWA_2021, INLAND, KHOKHA_2017) }],
  ['Houthi-held Yemen', '2022-01', 2024, { ...HOUTHI, draw: houthi(TOP_NO_MIDI(45.6), EAST_2021, ABDIYAH, INLAND, KHOKHA_2017) }],

  // ══ Somalia, 2006–2024 ══
  ['Somalia', '2006-06', '2006-11', { within: SO, under: true, member: '', wikidata: 'Q1045', draw: SOMALIA_BOX }],
  ['Somalia', '2009-02', 2024, { within: SO, under: true, member: '', wikidata: 'Q1045', draw: SOMALIA_BOX }],
  ['Islamic Courts Union', '2006-06', '2006-07', { ...SOM, draw: ICU.jun }],
  ['Islamic Courts Union', '2006-08', '2006-08', { ...SOM, draw: ICU.aug }],
  ['Islamic Courts Union', '2006-09', '2006-11', { ...SOM, draw: ICU.sep }],
  ['Islamic Courts Union', '2006-12', '2006-12', { ...SOM, draw: ICU.dec }],
  // Al-Shabaab: Kismayo (22 August 2008), Merca and the Shabelle (November 2008); after Ethiopia
  // left, Baidoa (26 January 2009) and most of the south and centre, with all of Mogadishu but the
  // government's few districts.
  ['Al-Shabaab', '2008-08', '2008-10', { ...SOM, draw: [[41.0, -1.7], [41.0, 0.0], [41.8, 0.6], [42.5, 1.1], [43.0, 0.8], [43.3, 0.0], [43.0, -2.2]] }],
  ['Al-Shabaab', '2008-11', '2008-12', { ...SOM, draw: [[41.0, -1.7], [41.0, 1.0], [41.6, 2.0], [42.2, 2.6], [43.0, 2.7], [43.6, 2.6], [44.2, 2.4], [44.7, 2.1], [44.95, 1.85], [45.0, 1.5], [43.0, -2.2]] }],
  ['Al-Shabaab', '2009-01', '2011-07', { ...SOM, draw: shabaab(W_KENYA, N_PEAK, MOG_2009) }],
  // Out of Mogadishu (6 August 2011); Kenya's Operation Linda Nchi (October); Ethiopia retakes
  // Beledweyne (31 December) and Baidoa (22 February 2012); Afgoye and Afmadow (May), Merca (27
  // August), Kismayo (28–29 September), Wanlaweyn (October), Jowhar (8 December 2012).
  ['Al-Shabaab', '2011-08', '2011-09', { ...SOM, draw: shabaab(W_KENYA, N_PEAK, MOG_2011) }],
  ['Al-Shabaab', '2011-10', '2011-11', { ...SOM, draw: shabaab(W_KENYA_2011, N_PEAK, MOG_2011, [[43.0, -2.2], [42.3, -1.8]]) }],
  ['Al-Shabaab', '2011-12', '2012-01', { ...SOM, draw: shabaab(W_KENYA_2011, N_BELET, MOG_2011, [[43.0, -2.2], [42.3, -1.8]]) }],
  ['Al-Shabaab', '2012-02', '2012-04', { ...SOM, draw: shabaab(W_KENYA_2011.slice(0, -1), N_BAIDOA, MOG_2011, [[43.0, -2.2], [42.3, -1.8]]) }],
  ['Al-Shabaab', '2012-05', '2012-07', { ...SOM, draw: shabaab(W_AFMADOW.slice(0, -1), N_BAIDOA, MOG_2012, [[43.0, -2.2], [42.3, -1.8]]) }],
  ['Al-Shabaab', '2012-08', '2012-08', { ...SOM, draw: shabaab(W_AFMADOW.slice(0, -1), N_BAIDOA, MERCA_2012, [[43.0, -2.2], [42.3, -1.8]]) }],
  ['Al-Shabaab', '2012-09', '2012-11', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_BAIDOA, WANLA_2012, SEA_SW_2012) }],
  ['Al-Shabaab', '2012-12', '2014-02', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_BAIDOA, JOWHAR_2012, SEA_SW_2012) }],
  // AMISOM's Operation Eagle (March 2014: El Bur, Bulo Burte, Qoryoley, Wajid) and Operation Indian
  // Ocean (Adale, Bulo Mareer, Tiyeglow in August; Barawe, 5 October 2014); Operation Juba Corridor
  // (Bardhere and Dinsoor, July 2015); towns left by Ethiopia's troops in 2016 (El Bur, Moqokori,
  // Halgan) fall back to al-Shabaab. Then little change until the 2022–23 offensive.
  ['Al-Shabaab', '2014-03', '2014-07', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_EAGLE, QORYOLEY_2014, SEA_SW_2012) }],
  ['Al-Shabaab', '2014-08', '2014-09', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_INDIAN, BARAWE_2014_AUG, SEA_SW_2012) }],
  ['Al-Shabaab', '2014-10', '2015-06', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_INDIAN, BARAWE_2014, SEA_SW_2012) }],
  ['Al-Shabaab', '2015-07', '2016-09', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_JUBA, BARAWE_2014, SEA_SW_2012) }],
  ['Al-Shabaab', '2016-10', '2022-07', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_2016, BARAWE_2014, SEA_SW_2012) }],
  // The government's offensive with the clan militias: Hiiraan and Middle Shabelle (August–December
  // 2022, Adan Yabaal 7 December), Harardhere and El Dheer (January 2023).
  ['Al-Shabaab', '2022-08', '2022-12', { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_HIIRAAN, ADANYABAAL_2022, SEA_SW_2012) }],
  ['Al-Shabaab', '2023-01', 2024, { ...SOM, draw: shabaab(W_KISMAYO.slice(0, -1), N_GALMUDUG, ADANYABAAL_2022, SEA_SW_2012) }],

  // ══ Libya, 2011 ══
  // The rebels' National Transitional Council: the east from 17–20 February with Misrata, Zawiya and
  // the Nafusa towns; Gaddafi's counter-attack (March) retakes Zawiya and stops at Benghazi, the
  // front then settles between Ajdabiya and Brega; Misrata's siege broken (May); the Nafusa
  // mountains (April–July); the coast and Tripoli (13–28 August); Sabha and the Fezzan (September);
  // Bani Walid (17 October) and Sirte (20 October) last.
  ['National Transitional Council', '2011-02', '2011-02', { ...NTC, draw: EAST(19.4) }],
  ['National Transitional Council', '2011-02', '2011-02', { ...NTC, draw: MISRATA }],
  ['National Transitional Council', '2011-02', '2011-02', { ...NTC, draw: ZAWIYA }],
  ['National Transitional Council', '2011-02', '2011-02', { ...NTC, draw: NAFUSA_FEB }],
  ['National Transitional Council', '2011-03', '2011-07', { ...NTC, draw: EAST(19.95) }],
  ['National Transitional Council', '2011-03', '2011-04', { ...NTC, draw: MISRATA }],
  ['National Transitional Council', '2011-05', '2011-06', { ...NTC, draw: MISRATA_MAY }],
  ['National Transitional Council', '2011-07', '2011-07', { ...NTC, draw: MISRATA_JUL }],
  ['National Transitional Council', '2011-03', '2011-03', { ...NTC, draw: NAFUSA_MAR }],
  ['National Transitional Council', '2011-04', '2011-05', { ...NTC, draw: NAFUSA_APR }],
  ['National Transitional Council', '2011-06', '2011-07', { ...NTC, draw: NAFUSA_JUN }],
  // From the fall of Tripoli the council holds the country; what Gaddafi's side keeps is drawn back over it.
  ['National Transitional Council', '2011-08', '2011-09', { ...NTC, draw: LIBYA_BOX }],
  ['Libya', '2011-08', '2011-08', { ...LIBYA_AS, draw: LOYAL_AUG }],
  ['Libya', '2011-09', '2011-09', { ...LIBYA_AS, draw: LOYAL_SIRTE }],
  ['Libya', '2011-09', '2011-09', { ...LIBYA_AS, draw: LOYAL_BANI_WALID }],

  // ══ Libya, 2014–2021 ══
  // Haftar's side: the east, with the oil crescent (the Petroleum Facilities Guard, then the LNA from
  // September 2016); al-Jufra and Brak (May–June 2017); the Fezzan (Sabha in January 2019, the rest
  // in February); the Tripoli offensive (4 April 2019 – 4 June 2020), with Gharyan till 26 June 2019,
  // Sirte from 6 January 2020 and the west coast till April–May 2020; then the Sirte–Jufra line.
  ['Libya', '2014-08', '2021-02', { within: LY, under: true, member: '', wikidata: 'Q1016', draw: LIBYA_BOX }],
  ['Libya (Tobruk government)', '2014-08', '2017-04', { ...TOBRUK, draw: T_2014 }],
  ['Libya (Tobruk government)', '2017-05', '2018-12', { ...TOBRUK, draw: T_2017 }],
  ['Libya (Tobruk government)', '2019-01', '2019-01', { ...TOBRUK, draw: T_JAN_2019 }],
  ['Libya (Tobruk government)', '2019-02', '2019-03', { ...TOBRUK, draw: T_FEB_2019 }],
  ['Libya (Tobruk government)', '2019-04', '2019-05', { ...TOBRUK, draw: T_TRIPOLI(COAST_2019, TRIPOLI_GHARYAN) }],
  ['Libya (Tobruk government)', '2019-06', '2019-12', { ...TOBRUK, draw: T_TRIPOLI(COAST_2019, TRIPOLI) }],
  ['Libya (Tobruk government)', '2020-01', '2020-05', { ...TOBRUK, draw: T_TRIPOLI(COAST_2020, TRIPOLI) }],
  ['Libya (Tobruk government)', '2019-04', '2020-03', { ...TOBRUK, draw: WEST_COAST }],
  ['Libya (Tobruk government)', '2020-04', '2020-04', { ...TOBRUK, draw: WATIYA }],
  ['Libya (Tobruk government)', '2020-06', '2021-02', { ...TOBRUK, draw: T_2020 }],
  // Libya keeps Cliopatria’s 1999 name (build-ohm.mjs) while Gaddafi held out: Sirte fell on 20
  // October 2011.
  ['Libya', '2011-10', 2024, { rename: 'State of Libya' }],
]
