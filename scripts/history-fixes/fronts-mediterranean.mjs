// World War II in North Africa, East Africa and Italy, month by month, in scripts/history-fixes.mjs
// format: [name, from, to, action].
//
// Applied last, after every other late fix, so it first resets what it replaces (Libya, the Axis-held
// strip of Egypt, Tunisia, Italian East Africa's front, peninsular Italy) and then draws each phase
// of the front as it stood at the end of its last month. One fixed shape per phase, accurate to
// roughly 30–80 km; small pockets (the Bardia and Halfaya garrisons, the Anzio beachhead) are drawn
// where they lasted a month or more.
//
// Sides: Axis-held Libya and Egypt are 'Italian Africa' (the Panzerarmee was German-Italian, Libya
// Italian); Allied-held Libya and Italian East Africa are 'British Africa' (British military
// administration), Ethiopia 'Ethiopia' from Haile Selassie's return to Addis Ababa (5 May 1941);
// the Axis bridgehead in Tunisia 'Nazi Germany'; Allied-held Sicily before the armistice the Allied
// Military Government, and from September 1943 the Allied side of Italy the Kingdom of Italy and
// the German-held side the Italian Social Republic.
//
// Sources: Wikipedia, "Western Desert campaign", "Italian invasion of Egypt", "Operation Compass",
// "Operation Sonnenblume", "Siege of Tobruk", "Operation Crusader", "Battle of Gazala", "First" and
// "Second Battle of El Alamein", "Tunisian campaign", "East African campaign (World War II)",
// "Italian conquest of British Somaliland", "Battle of Keren", "Battle of Gondar", "Capture of
// Kufra", "Allied invasion of Sicily", "Italian campaign (World War II)", "Gustav Line", "Battle of
// Anzio", "Gothic Line", "Spring 1945 offensive in Italy", and the campaign maps in them (West
// Point atlas of the Second World War, Mediterranean theatre).

// ── Outlines ([lon, lat] corners) ──

// Boxes that are cut to a state's shape (`within`), so their edges only need to stay off its neighbours.
const LIBYA = [[9.3, 33.5], [25.3, 33.5], [25.3, 19.4], [9.3, 19.4]]
const EAST_AFRICA = [[33, -2], [52, -2], [52, 18.5], [33, 18.5]]
const ITALY = [[6, 35.4], [19, 35.4], [19, 47.2], [6, 47.2]]
const LIGURIA = [[7.5, 43.7], [10.2, 43.7], [10.2, 44.7], [7.5, 44.7]]
// Tunisia, to the Algerian border (cut to French Africa, so any Algeria inside it stays French Africa).
const TUNISIA = [[8.65, 37.6], [12, 37.6], [12, 30], [9.5, 30.2], [9.1, 30.9], [8.0, 32.0], [7.5, 33.2], [8.2, 34.1], [8.25, 35.2], [8.4, 35.8], [8.25, 36.5], [8.6, 36.95]]
// Tunisia and the coast of eastern Algeria, out to sea (Djerba, the Kerkennah islands, and Cap Bon,
// which the source leaves blank).
const TUNISIA_SEA = [[7.4, 37.6], [11.7, 37.6], [11.7, 33.2], [11.55, 33.17], [11.5, 32.4], [10.3, 31.7], [10.2, 30.9], [9.5, 30.2], [9.1, 30.9], [8.0, 32.0], [7.4, 33.2]]

// ── Libya and Egypt ──
// Allied-held eastern Libya: the land east of a line drawn from the coast southwards, closed along
// the Egyptian border (east of it the outline is cut to Libya's shape; `east` is for fills kept to land).
const libyaEast = (line, east = 25.3) => [...line, [east, line.at(-1)[1]], [east, 33.5]]
const LIBYA_DEC_1940 = [[24.85, 33.5], [24.85, 31.62], [24.8, 31.0], [24.85, 30.3]] // Capuzzo and Sidi Omar; Bardia still Italian
const LIBYA_JAN_1941 = [[22.55, 33.5], [22.6, 32.6], [22.9, 31.9], [23.2, 31.0], [23.5, 30.3]] // Tobruk and Derna
const LIBYA_FEB_1941 = [[19.15, 33.5], [19.2, 30.3], [19.6, 29.95], [21.0, 29.95], [23.5, 30.1], [24.3, 30.1]] // Cyrenaica to El Agheila; Jalo and Jarabub Italian
const LIBYA_MAR_1941 = [[19.7, 33.5], [19.7, 30.3], [20.2, 29.9], [23.5, 29.9], [24.0, 29.5]] // back from El Agheila to Mersa Brega; Jarabub taken
// The Tobruk perimeter (besieged April–November 1941), and the Axis garrisons on the frontier:
// Bardia (to 2 January 1942) and Sollum–Halfaya in Egypt (to 17 January 1942).
const TOBRUK = [[23.62, 32.12], [23.72, 31.92], [23.95, 31.86], [24.2, 31.92], [24.3, 32.05], [24.15, 32.15]]
const BARDIA = [[24.75, 31.95], [25.3, 31.95], [25.3, 31.55], [24.95, 31.55], [24.75, 31.7]]
const SOLLUM = [[24.9, 31.75], [25.45, 31.75], [25.45, 31.4], [24.9, 31.4]]
const LIBYA_NOV_1941 = [[24.0, 33.5], [24.0, 31.95], [23.8, 31.6], [23.6, 30.3], [24.0, 29.5]] // Crusader: the frontier and the corridor to Tobruk
const JALO = [[21.2, 28.7], [22.0, 28.7], [22.0, 29.4], [21.2, 29.4]] // E Force, 24 November 1941 – January 1942
const LIBYA_DEC_1941 = [[20.4, 33.5], [20.4, 30.6], [20.6, 30.0], [21.2, 29.4], [21.2, 28.7], [22.5, 28.7], [24.0, 29.4]] // Benghazi (24 December), to Agedabia
const LIBYA_JAN_1942 = [[21.1, 33.5], [21.3, 32.2], [22.3, 31.3], [23.5, 30.3], [24.0, 29.4]] // Rommel retakes Benghazi (29 January)
const LIBYA_GAZALA = [[23.1, 33.5], [23.1, 32.15], [23.25, 31.8], [23.45, 31.55], [23.55, 31.0], [23.8, 30.3], [24.0, 29.4]] // the Gazala–Bir Hakeim line
const LIBYA_NOV_1942 = [[19.65, 33.5], [19.7, 30.3], [19.9, 29.0], [20.5, 27.0], [21.0, 25.0], [21.0, 19.4]] // Cyrenaica, to the El Agheila line
const LIBYA_DEC_1942 = [[15.7, 33.5], [15.7, 30.5], [17.0, 29.0], [19.0, 26.0], [20.0, 22.5], [20.0, 19.4]] // Sirte (25 December), to the Buerat line
// [from, to, line]: Allied-held Libya by month.
const LIBYA_PHASES = [
  ['1940-12', '1940-12', LIBYA_DEC_1940], // Compass: Sidi Barrani (10 December), Egypt cleared by 16 December
  ['1941-01', '1941-01', LIBYA_JAN_1941], // Bardia (5 January), Tobruk (22 January), Derna (30 January)
  ['1941-02', '1941-02', LIBYA_FEB_1941], // Benghazi, Beda Fomm (7 February), El Agheila
  ['1941-03', '1941-03', LIBYA_MAR_1941], // Rommel takes El Agheila (24 March) and Mersa Brega (31 March); Jarabub taken (21 March)
  ['1941-11', '1941-11', LIBYA_NOV_1941], // Crusader (18 November): the frontier won, Tobruk reached (27 November)
  ['1941-12', '1941-12', LIBYA_DEC_1941], // Rommel falls back to Agedabia; Benghazi (24 December)
  ['1942-01', '1942-01', LIBYA_JAN_1942], // Rommel strikes back: Agedabia (22 January), Benghazi (29 January)
  ['1942-02', '1942-05', LIBYA_GAZALA], // the Gazala line (the battle of Gazala from 26 May; Tobruk falls 21 June)
  ['1942-11', '1942-11', LIBYA_NOV_1942], // after El Alamein: Tobruk (13 November), Benghazi (20 November)
  ['1942-12', '1942-12', LIBYA_DEC_1942], // El Agheila (13–16 December), Sirte (25 December)
]
// Libya without Tunisia and Egypt, to fill what the 1940 shape leaves along the coast.
const LIBYA_FILL = [[11.55, 33.5], [25.1, 33.5], [25.1, 19.4], [9.3, 19.4], [9.3, 30.2], [10.2, 30.9], [10.0, 31.6], [11.55, 32.6]]
// The last of Libya in Axis hands at the end of January 1943: the coast west of Tripoli, Zuwara and the border.
const ZUWARA = [[11.3, 33.4], [12.35, 33.4], [12.35, 32.55], [11.3, 32.55]]
// Kufra, taken by Leclerc's Free French on 1 March 1941.
const KUFRA = [[22.4, 23.4], [23.9, 23.3], [24.4, 24.0], [23.9, 25.0], [22.8, 25.2], [22.2, 24.4]] // the Kufra oases
// Axis-held Egypt: Sollum to Sidi Barrani and the camps at Nibeiwa and Sofafi (September – December
// 1940); everything west of the El Alamein line and north of the Qattara Depression, with Siwa (June
// – November 1942).
const EGYPT_SIDI_BARRANI = [[24.5, 32], [26.3, 31.8], [26.3, 31.45], [26.1, 31.15], [25.6, 31.0], [24.5, 31.0]]
const EGYPT_ALAMEIN = [[24.5, 32], [29.0, 31.2], [28.95, 30.9], [28.85, 30.7], [28.6, 30.45], [28.2, 30.2], [27.0, 29.5], [26.0, 28.9], [24.5, 28.9]]

// ── Tunisia: the Axis bridgehead ──
// November 1942 – January 1943: Bizerte, Tunis and the coastal plain east of the Eastern Dorsal
// (Allies at Medjez el Bab, the French on the Dorsal passes, Gafsa Allied), and the south to Libya.
const TUNISIA_NOV_1942 = [
  [9.2, 37.6], [9.25, 37.1], [9.55, 36.75], [9.9, 36.4], [10.0, 36.0], [9.85, 35.6], [9.75, 35.0], [9.6, 34.55], [9.2, 34.25],
  [8.9, 33.95], [8.3, 33.6], [8.0, 32.5], [9.5, 30.0], [12, 30], [12, 37.6],
]
// After Kasserine (end of February 1943): Faïd, Gafsa and the Eastern Dorsal Axis; Ben Gardane and
// Medenine Allied (the Eighth Army before the Mareth Line).
const TUNISIA_FEB_1943 = [
  [9.2, 37.6], [9.25, 37.1], [9.5, 36.75], [9.8, 36.4], [9.75, 36.0], [9.55, 35.6], [9.4, 35.0], [9.0, 34.6], [8.6, 34.3],
  [8.3, 33.6], [8.0, 32.5], [9.5, 31.0], [10.0, 33.3], [10.6, 33.45], [11.2, 33.6], [12, 34.0], [12, 37.6],
]
// End of March 1943: the Mareth Line turned, Gabès (29 March) and Gafsa (17 March) lost: the Axis
// behind Wadi Akarit and the Eastern Dorsal.
const TUNISIA_MAR_1943 = [
  [9.2, 37.6], [9.25, 37.1], [9.5, 36.75], [9.8, 36.4], [9.75, 36.0], [9.6, 35.6], [9.55, 35.0], [9.7, 34.6], [10.0, 34.25],
  [10.2, 34.1], [12, 34.1], [12, 37.6],
]
// End of April 1943: the north-east corner, Bizerte–Mateur–Tunis–Enfidaville and Cap Bon.
const TUNISIA_APR_1943 = [
  [9.3, 37.6], [9.35, 37.2], [9.6, 36.95], [9.75, 36.75], [9.85, 36.55], [10.05, 36.35], [10.3, 36.15], [10.55, 36.05], [11.5, 36.05], [11.5, 37.6],
]
// [from, to, outline]: the Axis bridgehead by month.
const TUNISIA_PHASES = [
  ['1942-11', '1943-01', TUNISIA_NOV_1942], // landings at Tunis (9 November); Medjez el Bab, Longstop Hill (December); Faïd (30 January)
  ['1943-02', '1943-02', TUNISIA_FEB_1943], // Kasserine (14–22 February) and back; the Eighth Army at Medenine
  ['1943-03', '1943-03', TUNISIA_MAR_1943], // the Mareth Line (20–27 March), Gabès (29 March), Gafsa and El Guettar
  ['1943-04', '1943-04', TUNISIA_APR_1943], // Wadi Akarit (6 April), Sfax, Sousse, Kairouan, Enfidaville (20 April)
]

// ── Italian East Africa ──
// Taken by Italy in July 1940: Kassala and Gallabat in the Sudan, Moyale in Kenya.
const KASSALA = [[36.15, 15.2], [36.75, 15.2], [36.75, 15.75], [36.15, 15.75]]
const GALLABAT = [[35.85, 12.7], [36.3, 12.7], [36.3, 13.2], [35.85, 13.2]]
const MOYALE = [[38.7, 3.0], [39.7, 3.0], [39.7, 3.6], [38.7, 3.6]]
// British Somaliland (the source puts it in both British and Italian Africa until August 1940): a box
// cut to British Africa's 1939 shape.
const SOMALILAND = [[42.4, 12.6], [51.5, 12.6], [51.5, 7.5], [42.4, 7.5]]
// What the British held of Italian East Africa. January 1941: western Eritrea to Agordat.
const EA_JAN_1941 = [[36.3, 14.2], [37.0, 14.2], [37.6, 15.1], [37.75, 15.9], [37.4, 16.9], [36.3, 16.9]]
// February 1941: western Eritrea to Keren; Jubaland and the coast to Mogadishu (25 February); Mega and Moyale.
const ERITREA_FEB_1941 = [[36.3, 14.2], [37.3, 14.2], [38.2, 15.4], [38.3, 15.9], [38.1, 16.9], [36.3, 16.9]]
const SOMALIA_FEB_1941 = [[40.8, -2], [40.8, 2.6], [42.3, 2.6], [43.6, 2.5], [45.4, 2.3], [46.5, 1.5], [46.5, -2]]
const MEGA = [[37.9, 3.3], [39.6, 3.3], [39.6, 4.2], [37.9, 4.2]]
// March 1941: Keren (27 March) and northern Eritrea; all of Somalia, the Ogaden, Jijiga, Harar and Dire
// Dawa; British Somaliland (Berbera, 16 March); western Gojjam (Burye, 4 March).
const ERITREA_MAR_1941 = [[36.3, 14.2], [37.3, 14.2], [38.2, 15.3], [38.7, 15.6], [38.9, 16.2], [39.1, 18.1], [36.3, 18.1]]
const SOMALIA_MAR_1941 = [[40.8, -2], [40.8, 2.6], [41.9, 4.0], [42.3, 5.5], [41.8, 7.5], [41.5, 9.0], [41.7, 9.8], [42.3, 10.8], [42.5, 12.5], [52, 12.5], [52, -2]]
const GOJJAM_MAR_1941 = [[34.9, 10.3], [35.6, 11.6], [36.4, 11.7], [37.2, 11.0], [37.3, 10.5], [36.5, 9.9], [35.2, 9.8]]
// What Italy still held. April 1941 (Asmara 1 April, Addis Ababa 6 April, Dessie 26 April): Amba
// Alagi, Gondar and Begemder; Dancalia and Assab; Galla-Sidamo in the south-west.
const GONDAR_APR_1941 = [
  [36.5, 13.6], [37.4, 13.9], [38.3, 13.6], [38.9, 13.2], [39.7, 13.1], [39.8, 12.4], [39.0, 12.0], [38.3, 11.6], [37.6, 11.55], [37.0, 12.0], [36.5, 12.8],
]
const DANCALIA = [[40.0, 14.7], [41.0, 14.7], [43.4, 12.7], [42.4, 12.2], [41.5, 13.0], [40.3, 14.0]]
const SIDAMO_APR_1941 = [
  [34.0, 9.5], [35.5, 9.8], [37.0, 9.3], [38.0, 8.8], [38.8, 8.0], [39.5, 7.0], [40.0, 5.8], [39.6, 4.5], [38.0, 4.5], [36.0, 4.3], [35.0, 5.0], [34.0, 6.5],
]
// May 1941 (Amba Alagi, 18 May; the Lakes, Soddu 22 May): Gondar and Begemder, Dancalia, the
// south-west beyond the lakes.
const GONDAR_MAY_1941 = [[36.5, 13.6], [37.4, 13.9], [38.2, 13.6], [38.6, 13.0], [38.4, 12.2], [38.3, 11.6], [37.6, 11.55], [37.0, 12.0], [36.5, 12.8]]
const SIDAMO_MAY_1941 = [[34.0, 9.3], [35.5, 9.6], [36.6, 9.2], [37.6, 8.3], [37.8, 7.3], [37.2, 6.2], [36.0, 5.5], [35.0, 5.0], [34.0, 6.5]]
// June 1941 (Jimma 21 June, Assab 11 June): Gondar and Debre Tabor; Gimbi and Dembidolo (surrendered 6 July).
const DEMBIDOLO = [[34.3, 8.0], [34.3, 9.6], [35.6, 9.6], [36.2, 9.0], [35.8, 8.0], [35.0, 7.5]]
// July – October 1941 (Debre Tabor 6 July): Gondar, Wolchefit and the land north of Lake Tana.
const GONDAR_JUL_1941 = [[36.8, 13.0], [37.4, 13.5], [38.0, 13.35], [38.2, 12.8], [37.9, 12.2], [37.4, 12.0], [37.0, 12.3]]

// ── Italy ──
// The Allied-held south of the peninsula: land south of a line drawn from the Adriatic westwards,
// which runs out to sea to keep Sardinia (and, cut to Italy's shape, Corsica stays out).
const italySouth = (line) => [[6, 35.4], [19, 35.4], [19, line[0][1]], ...line]
// Sicily at the end of July 1943 (Palermo 22 July): all but the north-east, behind the San Fratello–
// Troina–Adrano–Catania line; and the whole island (Messina, 17 August).
const SICILY_JUL_1943 = [[11.8, 35.4], [15.2, 35.4], [15.2, 37.45], [14.85, 37.6], [14.6, 37.8], [14.55, 38.4], [11.8, 38.4]]
const SICILY = [[11.8, 35.4], [15.4, 35.4], [15.45, 37.9], [15.6, 38.0], [15.6, 38.4], [11.8, 38.4]]
// Fronts, east to west, out to sea north of Sardinia.
const SARDINIA_SEA = [[12.5, 40.9], [10.0, 41.6], [6, 41.6]]
const ITALY_SEP_1943 = italySouth([[16.5, 42.2], [15.25, 41.9], [15.2, 41.6], [15.1, 41.3], [14.8, 41.0], [14.45, 40.75], [14.3, 40.55], [13.5, 40.3], [12.0, 40.5], [10.0, 41.6], [6, 41.6]]) // Salerno, Avellino, Foggia
const ITALY_OCT_1943 = italySouth([[16.0, 42.3], [14.75, 42.08], [14.5, 41.8], [14.25, 41.55], [14.1, 41.35], [13.9, 41.15], [13.8, 41.05], ...SARDINIA_SEA]) // Naples, the Volturno and the Trigno
const ITALY_NOV_1943 = italySouth([[16.0, 42.4], [14.6, 42.25], [14.3, 41.9], [14.1, 41.6], [13.95, 41.4], [13.8, 41.25], [13.6, 41.05], ...SARDINIA_SEA]) // the Bernhardt Line and the Sangro
const ITALY_GUSTAV = italySouth([[16.0, 42.5], [14.42, 42.38], [14.3, 42.15], [14.1, 41.8], [13.85, 41.5], [13.77, 41.24], [13.6, 41.05], ...SARDINIA_SEA]) // Ortona, Cassino, the Garigliano
const ANZIO = [[12.48, 41.5], [12.55, 41.6], [12.68, 41.6], [12.85, 41.55], [12.98, 41.47], [12.98, 41.35], [12.5, 41.4]] // the beachhead, 22 January – 23 May 1944
const ITALY_MAY_1944 = italySouth([[16.0, 42.5], [14.42, 42.38], [14.2, 42.1], [13.9, 41.85], [13.4, 41.7], [12.95, 41.78], [12.75, 41.7], [12.5, 41.65], [12.4, 41.6], [10.0, 41.6], [6, 41.6]]) // Diadem: Cassino, the Anzio breakout
const ITALY_JUN_1944 = italySouth([[16.0, 43.5], [13.75, 43.3], [13.2, 43.15], [12.6, 43.15], [12.1, 43.13], [11.6, 43.0], [11.1, 43.05], [10.55, 43.05], [10.3, 43.0], [9.8, 43.0], [6, 43.0]]) // Rome, Elba, Lake Trasimeno, the Chienti
const ITALY_JUL_1944 = italySouth([[16.0, 44.0], [13.35, 43.68], [12.9, 43.6], [12.2, 43.55], [11.6, 43.6], [11.25, 43.74], [10.9, 43.72], [10.4, 43.68], [10.25, 43.6], [9.5, 43.2], [6, 43.2]]) // Ancona, Arezzo, Livorno, the Arno
const ITALY_AUG_1944 = italySouth([[16.0, 44.2], [12.85, 43.93], [12.4, 43.8], [12.0, 43.85], [11.6, 43.9], [11.25, 43.82], [10.9, 43.8], [10.4, 43.73], [10.25, 43.7], [9.5, 43.3], [6, 43.3]]) // Florence, the Foglia
const ITALY_SEP_1944 = italySouth([[16.0, 44.3], [12.43, 44.18], [12.2, 44.05], [11.75, 44.13], [11.5, 44.2], [11.2, 44.17], [10.9, 44.05], [10.6, 43.98], [10.2, 43.98], [10.1, 43.9], [9.5, 43.5], [6, 43.5]]) // the Gothic Line breached: Rimini, Pistoia, Lucca
const ITALY_OCT_1944 = italySouth([[16.0, 44.4], [12.33, 44.27], [12.1, 44.2], [11.8, 44.25], [11.5, 44.33], [11.2, 44.25], [10.9, 44.13], [10.6, 44.05], [10.2, 44.0], [10.1, 43.9], [9.5, 43.5], [6, 43.5]]) // Cesena, Monte Grande
const ITALY_NOV_1944 = italySouth([[16.0, 44.5], [12.28, 44.36], [12.05, 44.28], [11.9, 44.24], [11.5, 44.33], [11.2, 44.25], [10.9, 44.13], [10.6, 44.05], [10.2, 44.0], [10.1, 43.9], [9.5, 43.5], [6, 43.5]]) // Forlì
const ITALY_WINTER = italySouth([[16.0, 44.6], [12.3, 44.55], [12.0, 44.5], [11.9, 44.35], [11.55, 44.33], [11.2, 44.25], [10.9, 44.13], [10.6, 44.08], [10.2, 44.02], [10.1, 43.9], [9.5, 43.5], [6, 43.5]]) // Ravenna, Faenza, the Senio
// The north-east still German at the end of April 1945: South Tyrol, Trentino, Belluno, Friuli and Trieste.
const ITALY_NE_APR_1945 = [[10.4, 47.2], [10.45, 46.5], [10.9, 46.0], [11.3, 45.85], [11.9, 45.9], [12.3, 45.85], [12.6, 45.65], [13.0, 45.7], [13.2, 45.6], [14.2, 45.4], [14.5, 47.2]]

// ── Wikidata ids ──
const Q = {
  italianAfrica: 'Q926295', britishAfrica: 'Q179848', frenchAfrica: 'Q19951607', germany: 'Q7318', freeFrance: 'Q152582',
  kingdomOfItaly: 'Q172579', socialRepublic: 'Q153660', amgot: 'Q2838298',
}
const italian = { as: 'Italian Africa', wikidata: Q.italianAfrica, member: '' }
const british = { as: 'British Africa', wikidata: Q.britishAfrica, member: '(British Empire)' }
const french = { as: 'French Africa', wikidata: Q.frenchAfrica, member: '(Vichy France)' }
const axisTunisia = { as: 'Nazi Germany', wikidata: Q.germany, member: '' }
const allied = { as: 'Kingdom of Italy', wikidata: Q.kingdomOfItaly, member: '' }
const socialRepublic = { as: 'Italian Social Republic', wikidata: Q.socialRepublic, member: '' }
const amg = { as: 'Allied Military Government of Occupied Territories', wikidata: Q.amgot, member: '' }

const inLibya = ['Italian Africa', 1940]
const inEgypt = ['Kingdom of Egypt', 1940]
const inEastAfrica = ['Italian Africa', 1940]
const inItaly = ['Kingdom of Italy', 1945]

const FIXES = [
  // ── North Africa, September 1940 – January 1943 ──
  // Reset: Libya as Italy's in 1940. The source loses Cyrenaica from 1941 and puts Germany in
  // Tripolitania; earlier fixes fill Libya by box (also a sliver along the coast, outside the 1940
  // shape): those fills are taken away first.
  ['Italian Africa', '1941-01', '1943-01', { draw: LIBYA, eraseFrom: ['Italian Africa'], sea: true }],
  ['Italian Africa', '1940-09', '1943-01', { draw: LIBYA, within: inLibya, ...italian }],
  // Allied-held Libya, phase by phase (see the outlines for the events).
  ...LIBYA_PHASES.map(([from, to, line]) => ['Italian Africa', from, to, { draw: libyaEast(line), within: inLibya, ...british }]),
  // Tobruk besieged (11 April – 27 November 1941; the corridor to Ed Duda cut again 1 December).
  ['Italian Africa', '1941-04', '1941-11', { draw: TOBRUK, within: inLibya, ...british }],
  // Crusader: Jalo taken (24 November), the Bardia garrison holds out to 2 January 1942.
  ['Italian Africa', '1941-11', '1941-12', { draw: JALO, within: inLibya, ...british }],
  ['Italian Africa', '1941-11', '1941-12', { draw: BARDIA, within: inLibya, ...italian }],
  // Kufra, Free French from 1 March 1941 until Libya is all Allied.
  ['Italian Africa', '1941-03', '1942-12', { draw: KUFRA, within: inLibya, as: 'Free French', wikidata: Q.freeFrance, member: '' }],
  // Tripoli (23 January 1943) and the Fezzan: all but the corner by the Tunisian border, which the
  // Eighth Army reached on 4 February.
  ['Italian Africa', '1943-01', '1943-01', { draw: LIBYA, within: inLibya, ...british }],
  ['Italian Africa', '1943-01', '1943-01', { draw: ZUWARA, within: inLibya, ...italian }],
  // The coastal sliver outside the 1940 shape, to whoever holds the land behind it.
  ...LIBYA_PHASES.map(([from, to, line]) => ['British Africa', from, to, { draw: libyaEast(line, 25.1), under: true, ...british }]),
  ['British Africa', '1943-01', '1943-01', { draw: [[12.35, 33.5], [25.1, 33.5], [25.1, 19.4], [12.35, 19.4]], under: true, ...british }],
  ['Italian Africa', '1940-09', '1943-01', { draw: LIBYA_FILL, under: true, ...italian }],
  // Egypt, after Libya (an Axis-held piece of Egypt is 'Italian Africa' too, and would otherwise count
  // as Italian Africa's in 1940 for the outlines above). Italy invades Egypt (13–16 September 1940)
  // and digs in at Sidi Barrani, until Compass (9 December).
  ['Kingdom of Egypt', '1940-09', '1940-11', { draw: EGYPT_SIDI_BARRANI, within: inEgypt, ...italian }],
  // Sonnenblume: Sollum and Halfaya, April 1941 (Brevity and Battleaxe fail to retake them), until
  // Halfaya surrenders on 17 January 1942.
  ['Kingdom of Egypt', '1941-04', '1941-12', { draw: SOLLUM, within: inEgypt, ...italian }],
  // Tobruk falls (21 June 1942); Mersa Matruh (29 June); the Axis stopped at El Alamein (July) and
  // Alam Halfa (September), until Second El Alamein (23 October – 4 November).
  ['Kingdom of Egypt', '1942-06', '1942-10', { draw: EGYPT_ALAMEIN, within: inEgypt, ...italian }],

  // ── Tunisia, November 1942 – May 1943 ──
  // Reset: Tunisia French, as in 1942. The source makes it German for all of 1943, in pieces that
  // reach past the 1942 coast and onto Algeria's (taken away first, and filled last).
  ['Nazi Germany', '1943-01', '1943-12', { draw: TUNISIA_SEA, eraseFrom: ['Nazi Germany'], sea: true }],
  ['French Africa', '1942-11', '1943-12', { draw: TUNISIA, within: ['French Africa', 1942], ...french }],
  // The Axis bridgehead, phase by phase (see the outlines for the events); Tunis and Bizerte fall on
  // 7 May 1943 and the Axis surrenders on 13 May: Tunisia French from May.
  ...TUNISIA_PHASES.map(([from, to, outline]) => ['French Africa', from, to, { draw: outline, within: ['French Africa', 1942], ...axisTunisia }]),
  // The coast outside the 1942 shape, to whoever holds the land behind it.
  ...TUNISIA_PHASES.map(([from, to, outline]) => ['Nazi Germany', from, to, { draw: outline, under: true, ...axisTunisia }]),
  ['French Africa', '1942-11', '1943-12', { draw: TUNISIA_SEA, under: true, ...french }],

  // ── East Africa, June 1940 – November 1941 ──
  // British Somaliland, British until the Italian conquest (evacuated 19 August 1940).
  ['British Africa', 1940, '1940-07', { draw: SOMALILAND, within: ['British Africa', 1939], ...british }],
  // Italy takes Kassala, Gallabat and Moyale (4–10 July 1940). Gallabat retaken 6 November; Kassala
  // abandoned 18 January 1941; Kenyan Moyale until the advance into southern Ethiopia.
  ['British Africa', '1940-07', '1940-12', { draw: KASSALA, within: ['British Africa', 1939], ...italian }],
  ['British Africa', '1940-07', '1940-10', { draw: GALLABAT, within: ['British Africa', 1939], ...italian }],
  ['British Africa', '1940-07', '1941-01', { draw: MOYALE, within: ['British Africa', 1939], ...italian }],
  // The British advance into Eritrea (from 19 January 1941): Tessenei, to Agordat.
  ['Italian Africa', '1941-01', '1941-01', { draw: EA_JAN_1941, within: inEastAfrica, ...british }],
  // Agordat and Barentu (1–2 February), Keren besieged; Kismayo (14 February), Mogadishu (25 February); Mega (18 February).
  ['Italian Africa', '1941-02', '1941-02', { draw: ERITREA_FEB_1941, within: inEastAfrica, ...british }],
  ['Italian Africa', '1941-02', '1941-02', { draw: SOMALIA_FEB_1941, within: inEastAfrica, ...british }],
  ['Italian Africa', '1941-02', '1941-03', { draw: MEGA, within: inEastAfrica, ...british }],
  // Keren (27 March); Jijiga, Harar (25 March), Dire Dawa (29 March); Berbera (16 March); Gideon Force in Gojjam.
  ['Italian Africa', '1941-03', '1941-03', { draw: ERITREA_MAR_1941, within: inEastAfrica, ...british }],
  ['Italian Africa', '1941-03', '1941-03', { draw: SOMALIA_MAR_1941, within: inEastAfrica, ...british }],
  ['Italian Africa', '1941-03', '1941-03', { draw: GOJJAM_MAR_1941, within: inEastAfrica, ...british }],
  // Asmara (1 April), Addis Ababa (6 April), Massawa (8 April), Debre Markos, Dessie (26 April).
  ['Italian Africa', '1941-04', '1941-04', { draw: EAST_AFRICA, within: inEastAfrica, ...british }],
  ['Italian Africa', '1941-04', '1941-04', { draw: GONDAR_APR_1941, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-04', '1941-05', { draw: DANCALIA, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-04', '1941-04', { draw: SIDAMO_APR_1941, within: inEastAfrica, ...italian }],
  // Haile Selassie back in Addis Ababa (5 May 1941): Ethiopia restored (the source has it British
  // for the rest of 1941). Amba Alagi surrenders (18 May); the Lakes (May), Jimma (21 June), Assab
  // (11 June); Gazzera surrenders at Dembidolo (6 July); Debre Tabor (6 July), Wolchefit (28
  // September); Gondar, the last Italian stronghold, falls on 27 November 1941.
  ['Ethiopia', '1941-05', '1941-12', { restore: 1942 }],
  ['Italian Africa', '1941-05', '1941-05', { draw: GONDAR_MAY_1941, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-05', '1941-05', { draw: SIDAMO_MAY_1941, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-06', '1941-06', { draw: GONDAR_MAY_1941, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-06', '1941-06', { draw: DEMBIDOLO, within: inEastAfrica, ...italian }],
  ['Italian Africa', '1941-07', '1941-10', { draw: GONDAR_JUL_1941, within: inEastAfrica, ...italian }],

  // ── Italy, June 1943 – April 1945 ──
  // Sicily invaded 10 July 1943. (Pantelleria and Lampedusa, taken in June, aren't in the source.)
  ['Kingdom of Italy', '1943-07', '1943-07', { draw: SICILY_JUL_1943, within: inItaly, ...amg }],
  ['Kingdom of Italy', '1943-08', '1943-08', { draw: SICILY, within: inItaly, ...amg }],
  // The armistice (8 September 1943): Germany occupies the north and centre, Mussolini's Social
  // Republic is proclaimed (23 September); the Allies hold the south. Reset: all of Italy the
  // Social Republic's (the source draws the north as Germany and leaves the south blank), then the
  // Allied side, the Kingdom of Italy, on top.
  // (Earlier fixes draw the Social Republic too, partly outside Italy's 1945 shape: taken away first.)
  ['Italian Social Republic', '1943-09', '1945-04', { draw: ITALY, eraseFrom: ['Italian Social Republic'], sea: true }],
  ['Kingdom of Italy', '1943-09', '1945-03', { draw: ITALY, within: inItaly, ...socialRepublic }],
  // Liguria's coast, left out of the 1945 shape.
  ['Italian Social Republic', '1943-09', '1945-03', { draw: LIGURIA, under: true, ...socialRepublic }],
  ['Kingdom of Italy', '1945-04', '1945-04', { draw: LIGURIA, under: true, ...allied }],
  // The Italian-occupied corner of Savoy, held by the Germans from the armistice.
  ['Kingdom of Italy', '1943-09', '1943-09', { parts: [5, 43.5, 7.3, 46.5], rename: 'Nazi Germany', wikidata: Q.germany }],
  // Calabria (3 September), Taranto, Salerno (9 September), Foggia (27 September); Sardinia evacuated.
  ['Kingdom of Italy', '1943-09', '1943-09', { draw: ITALY_SEP_1943, within: inItaly, ...allied }],
  // Naples (1 October), Termoli, the Volturno and the Trigno.
  ['Kingdom of Italy', '1943-10', '1943-10', { draw: ITALY_OCT_1943, within: inItaly, ...allied }],
  // The Bernhardt Line: Mignano, the Sangro.
  ['Kingdom of Italy', '1943-11', '1943-11', { draw: ITALY_NOV_1943, within: inItaly, ...allied }],
  // The Gustav Line: Ortona (28 December), Cassino (January – May 1944); Anzio (22 January).
  ['Kingdom of Italy', '1943-12', '1944-04', { draw: ITALY_GUSTAV, within: inItaly, ...allied }],
  ['Kingdom of Italy', '1944-01', '1944-04', { draw: ANZIO, within: inItaly, ...allied }],
  // Operation Diadem (11 May): Cassino (18 May), the Anzio breakout (23 May), Valmontone.
  ['Kingdom of Italy', '1944-05', '1944-05', { draw: ITALY_MAY_1944, within: inItaly, ...allied }],
  // Rome (4 June), Grosseto, Elba, Perugia; Lake Trasimeno.
  ['Kingdom of Italy', '1944-06', '1944-06', { draw: ITALY_JUN_1944, within: inItaly, ...allied }],
  // Arezzo (16 July), Ancona (18 July), Livorno (19 July), the Arno.
  ['Kingdom of Italy', '1944-07', '1944-07', { draw: ITALY_JUL_1944, within: inItaly, ...allied }],
  // Florence (4–11 August); Operation Olive opens on the Adriatic (25 August).
  ['Kingdom of Italy', '1944-08', '1944-08', { draw: ITALY_AUG_1944, within: inItaly, ...allied }],
  // The Gothic Line breached: Pisa, Lucca, Pistoia, the Futa pass; Rimini (21 September).
  ['Kingdom of Italy', '1944-09', '1944-09', { draw: ITALY_SEP_1944, within: inItaly, ...allied }],
  // Cesena (20 October); the Americans stopped at Monte Grande, 15 km from Bologna.
  ['Kingdom of Italy', '1944-10', '1944-10', { draw: ITALY_OCT_1944, within: inItaly, ...allied }],
  // Forlì (9 November).
  ['Kingdom of Italy', '1944-11', '1944-11', { draw: ITALY_NOV_1944, within: inItaly, ...allied }],
  // Ravenna (4 December), Faenza (16 December): the winter line on the Senio, to April 1945.
  ['Kingdom of Italy', '1944-12', '1945-03', { draw: ITALY_WINTER, within: inItaly, ...allied }],
  // The spring offensive (9 April): Bologna (21 April), the Po, Genoa, Milan, Verona, Venice (28–29
  // April); the Germans in Italy surrender on 29 April (in force 2 May), still holding the north-east.
  ['Kingdom of Italy', '1945-04', '1945-04', { draw: ITALY, within: inItaly, ...allied }],
  ['Kingdom of Italy', '1945-04', '1945-04', { draw: ITALY_NE_APR_1945, within: inItaly, as: 'Nazi Germany', wikidata: Q.germany, member: '' }],
]

// As in wars-1900s.mjs: an outline cut to a state's shape needn't also be kept to land.
export default FIXES.map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
