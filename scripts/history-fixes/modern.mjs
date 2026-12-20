// Corrections to the OpenHistoricalMap data (2000–2024), applied by scripts/build-ohm.mjs. Same
// format as the other files here (see scripts/history-fixes.mjs). Each month shows the map at the
// end of that month; outlines are approximate (front lines to within a few km) and are kept inside
// the country they are taken from.
//
// De facto control is shown, as for Crimea (Russian from 2014 in OHM): breakaway states that held
// their land for the whole period, and the parts of Ukraine Russia occupied.

import { SOMALILAND, ABKHAZIA, KARABAKH } from './outlines.mjs'

const UA = ['Ukraine', 2013]
const ISIS = 'Q2429253' // the Islamic State (scripts/build-flags.mjs finds its flag by this)

// Front lines in Ukraine, north to south, as they stood at the end of each year. East of the line
// (up to the Russian border, drawn generously: the outline is kept inside Ukraine) is occupied.
const FAR_EAST = [[40.8, 46.6], [40.8, 50.6]]
const SOUTH_COAST = [[31.4, 46.45], [31.4, 46.25], [33.3, 46.25], [33.9, 46.22], [34.9, 46.1], [36.5, 46.45], [38.4, 46.9]]
const DNIPRO = [ // from Vasylivka down the Kakhovka reservoir and the Dnipro to the Kinburn spit
  [35.35, 47.47], [35.15, 47.62], [34.6, 47.53], [34.2, 47.3], [33.9, 47.1], [33.45, 46.8], [33.0, 46.66],
  [32.6, 46.62], [32.3, 46.52], [31.6, 46.55],
]
const FRONT_2022 = [ // after the Kharkiv and Kherson counter-offensives (Sept–Nov 2022)
  [38.6, 50.6], [38.05, 49.95], [38.0, 49.6], [38.05, 49.35], [38.12, 49.05], [38.17, 48.85], [38.08, 48.6],
  [37.95, 48.35], [37.8, 48.16], [37.68, 48.04], [37.55, 47.95], [37.4, 47.75], [36.9, 47.62], [36.4, 47.5],
  [35.9, 47.42],
]
// 2022 before the autumn counter-offensives. End of March: Russia still held the north-east of
// Kharkiv oblast short of Izium, the Luhansk front short of Severodonetsk, and the south.
const FRONT_MAR_2022 = [
  [36.0, 50.5], [36.25, 50.15], [36.6, 50.05], [36.8, 49.85], [36.85, 49.55], [37.15, 49.35], [37.6, 49.2], [38.1, 49.15],
  [38.35, 49.1], [38.55, 48.95], [38.65, 48.75], [38.5, 48.55], [38.36, 48.36], [38.0, 48.36], [37.85, 48.18], [37.73, 48.06],
  [37.6, 47.97], [37.45, 47.75], [37.1, 47.7], [36.9, 47.62], [36.4, 47.5], [35.9, 47.42],
]
// April–August: Izium (1 April), Lyman (May), Severodonetsk and Lysychansk (June–July) taken.
const FRONT_MID_2022 = [
  [36.2, 50.45], [36.4, 50.15], [36.75, 49.95], [36.85, 49.6], [36.75, 49.45], [37.0, 49.2], [37.4, 49.05], [37.75, 48.95],
  [38.25, 48.85], [38.15, 48.6], [37.95, 48.35], [37.8, 48.16], [37.55, 47.95], [37.4, 47.75], [36.9, 47.62], [36.4, 47.5],
  [35.9, 47.42],
]
// Until the Kherson counter-offensive Russia held the Dnipro's right bank too: the Kakhovka
// reservoir, then the line along Kherson oblast's edge to the Dnipro–Buh estuary and the Kinburn spit.
const RIGHT_BANK = [
  [35.35, 47.47], [35.15, 47.62], [34.6, 47.53], [34.25, 47.45], [33.95, 47.55], [33.5, 47.5], [33.2, 47.25], [32.75, 47.15],
  [32.7, 47.0], [32.85, 46.85], [32.4, 46.75], [32.1, 46.65], [31.6, 46.55],
]
const RIGHT_BANK_OCT = [ // the north of the bridgehead (Dudchany, Novovorontsovka) retaken in early October
  [35.35, 47.47], [35.15, 47.62], [34.6, 47.53], [34.2, 47.3], [33.85, 47.1], [33.6, 47.05], [33.2, 47.1], [32.8, 47.1],
  [32.7, 47.0], [32.85, 46.85], [32.4, 46.75], [32.1, 46.65], [31.6, 46.55],
]
// The north in March 2022, until the withdrawal from Kyiv, Chernihiv and Sumy oblasts (early April):
// north-west of Kyiv (Chornobyl, Borodianka, Bucha), and east of the Dnipro the land from the border
// to the edge of Brovary, around besieged Chernihiv and Sumy.
const KYIV_NW_2022 = [[29.3, 51.6], [29.5, 51.05], [29.8, 50.65], [30.1, 50.5], [30.35, 50.55], [30.5, 50.85], [30.55, 51.3], [30.6, 51.6]]
const NORTH_EAST_2022 = [
  [30.6, 52.6], [30.6, 51.6], [31.0, 51.35], [31.2, 51.4], [31.22, 51.56], [31.4, 51.56], [31.42, 51.42], [31.1, 51.3], // around Chernihiv
  [31.05, 50.95], [30.85, 50.6], [31.15, 50.65], [31.5, 50.9], [32.3, 51.0], [33.2, 51.15], [33.9, 50.85], [34.6, 50.45],
  [34.7, 50.85], [34.75, 50.98], [34.9, 50.98], [34.95, 50.8], [35.2, 50.35], // around Sumy
  [35.6, 50.4], [35.6, 52.6],
]

export default [
  // OHM gives Yemen the United Arab Emirates’ Wikidata ID (Q878), and so its flag.
  ['Yemen', 2000, 2024, { rename: 'Yemen', wikidata: 'Q805' }],

  // --- Ukraine ---
  // OHM keeps Crimea in Ukraine's shape after Russia's 2014 annexation and relies on drawing order;
  // cut it out so Russia's Crimea is the only one, whatever order the shapes end up in.
  ['Crimea', '2014-03', 2024, { within: UA, eraseFrom: ['Ukraine'], draw: [[32.3, 46.05], [33.4, 46.2], [34.0, 46.22], [34.9, 46.1], [36.8, 45.6], [36.8, 44.2], [32.3, 44.2]] }],
  // April 2014 – February 2022: the Russian-backed "people's republics" (proclaimed April 2014),
  // drawn behind the 2015 Minsk II contact line throughout.
  ["Donetsk People's Republic", '2014-04', '2022-02', { within: UA, wikidata: 'Q16150196', draw: [
    [40.8, 48.75], [39.5, 48.62], [39.0, 48.55], [38.7, 48.58], [38.45, 48.52], [38.36, 48.36], [38.0, 48.36],
    [37.85, 48.18], [37.73, 48.06], [37.6, 47.97], [37.66, 47.75], [37.85, 47.45], [37.75, 47.07], [37.6, 46.6], [40.8, 46.6],
  ] }],
  ["Luhansk People's Republic", '2014-04', '2022-02', { within: UA, wikidata: 'Q16746854', draw: [
    [40.8, 48.75], [39.5, 48.62], [39.0, 48.55], [38.7, 48.58], [38.45, 48.52], [38.3, 48.45], [39.2, 48.05], [39.85, 47.85], [40.8, 47.85],
  ] }],
  // From the invasion (24 February 2022): Russia's occupation (annexation claimed September 2022),
  // drawn in Russia's colour like the rest of Russia (not as a breakaway). Phases of 2022 as above;
  // 2023–24 month by month in fronts-modern.mjs.
  ...[KYIV_NW_2022, NORTH_EAST_2022, [...FRONT_MAR_2022, ...RIGHT_BANK, ...SOUTH_COAST, ...FAR_EAST]].map((draw) =>
    ['Russian-occupied Ukraine', '2022-03', '2022-03', { within: UA, member: '(Russia)', wikidata: null, draw }]),
  ['Russian-occupied Ukraine', '2022-04', '2022-08', { within: UA, member: '(Russia)', wikidata: null, draw: [...FRONT_MID_2022, ...RIGHT_BANK, ...SOUTH_COAST, ...FAR_EAST] }],
  // Kharkiv counter-offensive (6 September – 1 October): back to the Oskil, Svatove and Kreminna.
  ['Russian-occupied Ukraine', '2022-09', '2022-09', { within: UA, member: '(Russia)', wikidata: null, draw: [...FRONT_2022, ...RIGHT_BANK, ...SOUTH_COAST, ...FAR_EAST] }],
  ['Russian-occupied Ukraine', '2022-10', '2022-10', { within: UA, member: '(Russia)', wikidata: null, draw: [...FRONT_2022, ...RIGHT_BANK_OCT, ...SOUTH_COAST, ...FAR_EAST] }],
  // Kherson retaken (11 November): the Dnipro is the line.
  ['Russian-occupied Ukraine', '2022-11', 2022, { within: UA, member: '(Russia)', wikidata: null, draw: [...FRONT_2022, ...DNIPRO, ...SOUTH_COAST, ...FAR_EAST] }],

  // --- Breakaway states holding their land throughout 2000–2024 ---
  ['Turkish Republic of Northern Cyprus', 2000, 2024, { within: ['Cyprus', 2000], wikidata: 'Q23681', draw: [ // north of the Green Line (1974)
    [32.5, 35.2], [32.75, 35.17], [33.0, 35.16], [33.2, 35.15], [33.36, 35.18], [33.45, 35.16], [33.7, 35.08],
    [33.95, 35.05], [34.3, 35.05], [34.8, 35.9], [32.5, 35.9],
  ] }],
  ['Somaliland', 2000, 2024, { within: ['Somalia', 2000], wikidata: 'Q34754', draw: SOMALILAND }], // independent de facto since 1991
  ['Transnistria', 2000, 2024, { within: ['Moldova', 2000], wikidata: 'Q907112', draw: [ // the Dniester's left bank and Bender, since 1992
    [28.4, 48.5], [28.45, 48.15], [28.75, 47.9], [28.95, 47.5], [29.12, 47.2], [29.38, 46.88], [29.55, 46.75],
    [29.88, 46.42], [31.0, 46.3], [31.0, 48.6],
  ] }],
  ['Abkhazia', 2000, 2024, { within: ['Georgia', 2000], wikidata: 'Q23334', draw: ABKHAZIA }], // since 1993
  ['South Ossetia', 2000, 2024, { within: ['Georgia', 2000], wikidata: 'Q23427', draw: [ // around Tskhinvali, since 1992
    [43.4, 42.15], [43.6, 42.0], [44.1, 42.05], [44.4, 42.2], [44.5, 42.5], [44.1, 42.65], [43.6, 42.6], [43.4, 42.45],
  ] }],
  // Nagorno-Karabakh: with the seven surrounding districts from the 1994 ceasefire until the 2020
  // war (ceasefire 10 November), then the rump around Stepanakert until the September 2023
  // offensive ended it.
  ['Republic of Artsakh', 2000, '2020-10', { within: ['Azerbaijan', 2010], wikidata: 'Q244165', draw: KARABAKH }],
  ['Republic of Artsakh', '2020-11', '2023-08', { within: ['Azerbaijan', 2020], wikidata: 'Q244165', draw: [
    [46.45, 40.25], [46.9, 40.15], [47.0, 39.95], [46.95, 39.7], [46.8, 39.66], [46.67, 39.79], [46.5, 39.9], [46.35, 40.1],
  ] }],
  // Western Sahara: shown apart from Morocco, as on most world maps (its status is unresolved).
  ['Western Sahara', 2000, 2024, { within: ['Morocco', 2000], wikidata: 'Q6250', draw: [
    [-17.5, 27.667], [-8.667, 27.667], [-8.667, 20.5], [-17.5, 20.5],
  ] }],

  // Kosovo: run by the UN (UNMIK) from June 1999 until it declared independence (17 February 2008),
  // formally still part of Yugoslavia / Serbia: shown inside it as a breakaway. From 2008 it's a
  // country of its own (OHM's Kosovo row).
  ['Kosovo (UN administration)', 2000, '2008-01', { within: ['Kosovo', 2010], wikidata: null, draw: [[19.8, 41.7], [22, 41.7], [22, 43.4], [19.8, 43.4]] }],

  // Land OHM gives to two countries at once.
  // The West Bank is in Israel's shape as well as Palestine's.
  ['Israel', 2000, 2024, { within: ['Palestine', 2010], eraseFrom: ['Israel'], draw: [[34.8, 31.2], [35.7, 31.2], [35.7, 32.7], [34.8, 32.7]] }],
  // Kafia Kingi, Heglig and Abyei, claimed by both Sudans since 2011, are run by Sudan (Abyei
  // jointly, under UN peacekeepers).
  ['South Sudan', '2011-07', 2024, { within: ['Sudan', 2015], eraseFrom: ['South Sudan'], draw: [[22.5, 8.3], [30.5, 8.3], [30.5, 11], [22.5, 11]] }],

  // --- Iraq ---
  // Iraqi Kurdistan: outside Baghdad's control behind the 1991 Green Line, under the allied no-fly
  // zone, until the 2003 invasion.
  ['Iraqi Kurdistan', 2000, '2003-03', { within: ['Iraq', 2000], wikidata: null, draw: [
    [42.3, 37.1], [42.7, 36.95], [43.0, 36.75], [43.3, 36.5], [43.55, 36.3], [43.85, 36.05], [44.1, 35.9], [44.35, 35.7],
    [44.7, 35.45], [45.0, 35.1], [45.25, 34.7], [45.5, 34.4], [46.5, 34.4], [46.5, 38], [42.3, 38],
  ] }],
  // The US-led invasion (20 March 2003; Baghdad fell 9 April): the Coalition Provisional Authority
  // governed Iraq until it handed over to the Iraqi Interim Government on 28 June 2004.
  ['Iraq', '2003-04', '2004-06', { rename: 'Coalition Provisional Authority', member: '(United States)' }],

  // --- Civil wars, 2000–2024 ---
  // One fixed shape per phase. The wars whose fronts moved month by month (Ukraine from 2023, Syria
  // and Iraq, Yemen, Somalia, Libya) are drawn in fronts-syria-iraq.mjs and fronts-modern.mjs.
  // Civil-war sides are drawn in their own colours (src/breakaways.js).
  // Afghanistan: OHM ends the Taliban's first emirate in 2000 and leaves 2001 blank until the
  // interim government (December 2001).
  ['Islamic Emirate of Afghanistan', 2000, 2000, { extend: '2001-11' }],
  // The US-led invasion (bombing from 7 October 2001): with American air support the Northern
  // Alliance took Mazar-i-Sharif (9 November), Herat and Kabul (12–13 November) and Kunduz; at the
  // end of November the Taliban held only the south, around Kandahar (surrendered 7 December).
  ['Northern Alliance', '2001-11', '2001-11', { within: ['Transitional Islamic State of Afghanistan', 2002], wikidata: null, draw: [
    [59.5, 38.8], [75.5, 38.8], [75.5, 28.5], [67.6, 28.5], [67.6, 31.2], [67.3, 32.6], [66.5, 33.4], [64.5, 33.4], [62.4, 32.3],
    [62.4, 28.5], [59.5, 28.5],
  ] }],
  // The Bonn agreement's interim administration (from 22 December 2001), until the Loya Jirga set up
  // the transitional state in June 2002.
  ['Transitional Islamic State of Afghanistan', '2001-12', '2002-05', { rename: 'Afghan Interim Administration' }],
  ['Northern Alliance', 2000, '2001-10', { within: ['Islamic Emirate of Afghanistan', 2000], wikidata: null, draw: [ // Massoud's north-east: Badakhshan and the Panjshir
    [69.2, 35.15], [69.9, 35.25], [70.4, 35.7], [71.3, 35.9], [72, 36], [75.5, 37.2], [74, 38.6], [70, 38.6], [69.5, 37.6], [69.6, 36.9], [69.9, 36.3], [69.3, 35.6],
  ] }],
  // Sri Lanka: the Tamil Tigers' Vanni, from before 2000 until the army's 2008–09 offensive (Kilinochchi fell 2 January 2009).
  ['Tamil Eelam', 2000, 2008, { within: ['Sri Lanka', 2005], wikidata: null, draw: [
    [79.95, 9.0], [80.05, 9.45], [80.3, 9.62], [80.6, 9.5], [81.2, 9.3], [81.2, 8.7], [80.9, 8.85], [80.5, 8.85], [80.1, 8.8], [79.95, 8.85],
  ] }],
  // Ivory Coast: the rebel north, from the September 2002 mutiny to Gbagbo's fall in April 2011.
  ['Forces Nouvelles', '2002-09', '2011-03', { within: ['Ivory Coast', 2005], wikidata: null, draw: [
    [-8.8, 7.0], [-7.4, 7.0], [-6.6, 7.3], [-5.6, 7.35], [-4.5, 7.6], [-3.6, 7.95], [-3.1, 8.3], [-2.3, 8.5], [-2.3, 11], [-8.8, 11],
  ] }],
  // Mali: the north, taken by Tuareg and Islamist rebels in April 2012, retaken with France in January 2013.
  ['Azawad', '2012-04', '2012-12', { within: ['Mali', 2010], wikidata: null, draw: [
    [-6.0, 15.6], [-4.6, 15.4], [-3.6, 15.1], [-2.6, 14.8], [-1.0, 14.9], [0.5, 14.9], [4.5, 15], [4.5, 25.5], [-6.6, 25.5], [-5.6, 16.5],
  ] }],
  // In Libya it held Sirte and the coast around it from mid-2015 until the 2016 battle for Sirte.
  ['Islamic State', '2015-06', '2016-05', { within: ['Libya', 2010], wikidata: ISIS, draw: [
    [15.5, 31.6], [16.3, 31.5], [17.2, 31.3], [18.4, 31.0], [18.4, 30.7], [17.5, 30.6], [16.6, 30.75], [15.8, 30.95], [15.4, 31.25],
  ] }],
]
