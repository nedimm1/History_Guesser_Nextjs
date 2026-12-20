// Wars of the 20th century, in scripts/history-fixes.mjs format: [name, from, to, action].
//
// Applied after the border changes are dated to the month, like civil-wars.mjs, so every date here
// is exact. The source draws most wars by year, as the year ended, and leaves out the fronts
// between: Kuwait is Iraqi for all of 1990, the Iran–Iraq and Korean wars don't move the map at
// all, and Germany keeps Warsaw, Belgrade and Brussels until its surrender. Here each phase of a
// front gets one fixed shape (as the phase ended), not a line redrawn month by month.
//
// Occupied land is drawn as the occupier (as the source does for Germany in 1940–44); a `draw` cut
// to another state's shape (`within`) takes that state's Wikidata id unless one is given, so the
// occupier's is set here.

// ── Outlines ([lon, lat] corners) ──

// Iran–Iraq. The east bank of the Shatt al-Arab (Khorramshahr, Abadan) and the Iranian side of the
// border north to the Hawizeh marshes: Iranian throughout, but drawn as Iraq's in the source.
const SHATT_EAST = [
  [48.6, 29.9], [48.5, 30.05], [48.35, 30.25], [48.2, 30.38], [48.05, 30.46], [47.95, 30.55], [47.75, 30.9], [47.68, 31.0],
  [47.7, 31.4], [48.5, 31.5], [49.5, 31], [49.5, 29.8],
]
// Iraqi-held Khuzestan: west of the Karun to the outskirts of Ahvaz and the Karkheh by Shush
// (October 1980); without the land round Abadan, cleared in September 1981; Khorramshahr and the
// border strip, retaken in May 1982.
const KHUZESTAN_1980 = [
  [47.95, 30.55], [48.03, 30.46], [48.2, 30.42], [48.3, 30.45], [48.45, 30.7], [48.55, 31.05], [48.55, 31.25], [48.35, 31.4],
  [48.2, 31.5], [48.05, 31.6], [48.1, 31.75], [48.3, 31.95], [48.2, 32.2], [48.1, 32.45], [47.6, 32.45], [47.3, 32.2],
  [47.45, 31.95], [47.7, 31.4], [47.68, 31.0], [47.75, 30.9],
]
const KHUZESTAN_1981 = [
  [47.95, 30.55], [48.03, 30.46], [48.2, 30.42], [48.27, 30.55], [48.4, 30.8], [48.5, 31.1], [48.5, 31.25], [48.3, 31.4],
  [48.0, 31.55], [47.9, 31.75], [48.05, 31.9], [48.2, 32.2], [48.1, 32.45], [47.6, 32.45], [47.3, 32.2], [47.45, 31.95],
  [47.7, 31.4], [47.68, 31.0], [47.75, 30.9],
]
const KHORRAMSHAHR_1982 = [[47.95, 30.55], [48.03, 30.46], [48.2, 30.42], [48.27, 30.55], [48.4, 30.8], [48.45, 31.0], [47.7, 31.05], [47.68, 31.0], [47.75, 30.9]]
// Qasr-e Shirin and Sumar, on the central front.
const QASR_E_SHIRIN = [[45.4, 34.65], [45.95, 34.7], [46.1, 34.35], [45.9, 34.0], [45.55, 34.1]]
// The Faw peninsula (Iranian February 1986 – April 1988) and the Majnoon oil field in the marshes (February 1984 – June 1988).
const FAW = [[48.15, 30.15], [48.4, 30.12], [48.62, 29.92], [48.6, 29.8], [48.15, 29.88]]
const MAJNOON = [[47.5, 31.15], [47.72, 31.15], [47.72, 30.88], [47.5, 30.88]]

// Korea. What the North held: Seoul and the land north of the Han (June 1950); everything west of
// the Taebaek range and the Naktong (July); all but the Pusan Perimeter (August–September); Seoul
// again, to the Pyeongtaek–Wonju–Samcheok line (January–February 1951). And what the UN held in the
// North before China's intervention drove it back (October–November 1950).
const KOREA_JUN_1950 = [[125, 37.25], [127.5, 37.2], [129.6, 37.4], [129.6, 38.7], [125, 38.7]]
const KOREA_JUL_1950 = [[125, 33.9], [127.7, 34.6], [128.0, 35.2], [128.3, 36.0], [128.6, 36.4], [129.6, 36.4], [129.6, 38.7], [125, 38.7]]
const KOREA_AUG_1950 = [
  [125, 33.9], [128.4, 34.7], [128.35, 35.2], [128.45, 35.5], [128.35, 35.99], [128.8, 36.15], [129.4, 36.1], [129.6, 36.15], [129.6, 38.7], [125, 38.7],
]
const KOREA_NOV_1950 = [[124, 37], [131, 37], [131, 42.5], [129.8, 41.9], [129, 41.2], [128, 40.8], [127.3, 40.3], [126, 40], [124.5, 39.8], [124, 39.8]]
const KOREA_JAN_1951 = [[125, 37.05], [127.0, 37.0], [128.0, 37.1], [129.2, 37.3], [129.6, 37.4], [129.6, 38.7], [125, 38.7]]

// Sinai east of the Suez Canal, and the Gaza Strip. The source leaves the north coast (El Arish)
// blank in every year and Gaza blank from 1948.
const SINAI = [[32.3, 31.35], [34.22, 31.33], [34.27, 31.22], [34.9, 29.49], [34.4, 27.6], [32.55, 29.9], [32.35, 30.5], [32.28, 31.0]]
const GAZA = [[34.21, 31.32], [34.27, 31.22], [34.38, 31.3], [34.48, 31.45], [34.57, 31.54], [34.52, 31.6], [34.48, 31.6]]
// Southern Lebanon under Israel: to the outskirts of Beirut (June 1982), south of the Awali river
// (from September 1983), then the security zone (from June 1985 until May 2000).
const LEBANON_1982 = [[35.0, 33.0], [35.45, 33.85], [35.65, 33.8], [35.8, 33.6], [35.85, 33.3], [35.65, 33.25], [35.6, 33.05]]
const LEBANON_AWALI = [[35.0, 33.0], [35.38, 33.6], [35.6, 33.55], [35.75, 33.45], [35.85, 33.3], [35.65, 33.25], [35.6, 33.05]]
const LEBANON_ZONE = [[35.1, 33.08], [35.2, 33.2], [35.4, 33.3], [35.55, 33.45], [35.7, 33.4], [35.85, 33.3], [35.65, 33.25], [35.6, 33.05]]

// The Ogaden, held by Somalia from August 1977 (Jijiga fell in September) until March 1978.
const OGADEN = [[41.6, 9.1], [42.5, 9.45], [43.4, 9.8], [45, 9], [48, 8], [48, 4], [41.9, 3.9], [40.5, 4.2], [40.0, 5.5], [40.8, 7.0], [41.5, 8.3]]
// The Falkland Islands (the source has West Falkland only, and from 1833 on).
const FALKLANDS = [[-61.5, -50.9], [-57.5, -50.9], [-57.5, -52.5], [-61.5, -52.5]]

// WWI. The corner of Belgium behind the Yser that the Belgian army held all war.
const YSER = [[2.5, 51.1], [2.75, 51.15], [2.86, 51.03], [2.95, 50.85], [2.92, 50.72], [2.55, 50.75]]
// Bessarabia, joined to Romania in April 1918.
const BESSARABIA = [[26.6, 48.5], [28.2, 48.5], [30.2, 46.5], [30.0, 45.4], [28.2, 45.4]]

// The Greco-Turkish War. Western Anatolia and Eastern Thrace (the box the war was fought in), and
// what Greece held: the Smyrna zone (May 1919), the zone with Bursa and Uşak (summer 1920), the
// Eskişehir–Afyon line (July 1921 – August 1922), and Eastern Thrace (July 1920 – October 1922).
const WEST_ANATOLIA = [[25.5, 37.3], [31.5, 37.3], [31.5, 42.2], [25.5, 42.2]]
const SMYRNA_ZONE = [[26.5, 39.45], [27.3, 39.4], [27.7, 39.2], [28.3, 38.7], [28.6, 38.3], [28.3, 37.85], [27.3, 37.6], [26.2, 37.9], [26.2, 39.0]]
const ANATOLIA_1920 = [
  [26.1, 40.5], [27.5, 40.5], [28.5, 40.45], [29.25, 40.45], [29.7, 40.0], [29.6, 39.4], [29.7, 38.6], [29.2, 38.1], [28.5, 37.75], [27.3, 37.5], [26.0, 37.9],
]
const ANATOLIA_1921 = [
  [26.1, 40.5], [29.3, 40.5], [30.0, 40.3], [30.6, 40.0], [30.8, 39.7], [30.8, 38.8], [30.5, 38.5], [29.8, 38.1], [29.2, 37.9], [28.5, 37.75],
  [27.3, 37.5], [26.0, 37.9],
]
const EAST_THRACE = [[25.9, 40.1], [25.9, 42.15], [28.6, 42.15], [28.6, 40.9], [26.2, 40.0]]

// The Polish–Soviet War. Vilnius and the Lida–Baranavichy region (April 1919); the Polish line on
// the Dvina and Berezina, beyond the later Riga border (August 1919 – April 1920); the right bank
// of the Dnieper with Kyiv, taken with Petliura's Ukrainians (May 1920); and the Soviet advances on
// the Bug (July and September 1920) and to the gates of Warsaw (August 1920).
const VILNIUS_1919 = [[24.0, 55.3], [26.8, 55.3], [26.8, 53.0], [24.0, 53.0]]
const EAST_GALICIA = [[22.7, 48.2], [26.6, 48.2], [26.6, 50.3], [22.7, 50.3]]
const BEREZINA_1919 = [[27.0, 55.3], [28.6, 55.0], [28.8, 54.3], [29.3, 53.2], [29.3, 52.0], [28.2, 51.4], [27.0, 51.5], [26.7, 52.5], [26.7, 54.0]]
const RIGHT_BANK_1920 = [[27.0, 51.5], [30.7, 51.5], [30.6, 50.4], [30.0, 49.5], [29.2, 48.6], [28.0, 48.4], [26.3, 48.6], [26.5, 49.8]]
const SOVIET_JUL_1920 = [[23.6, 56], [33, 56], [33, 48], [25.5, 48], [25.3, 49.5], [24.5, 50.3], [24.0, 51.3], [23.6, 52.1], [23.9, 53.0], [23.9, 54.0], [23.6, 55]]
const SOVIET_AUG_1920 = [
  [19.5, 54.4], [19.0, 52.7], [20.5, 52.5], [21.3, 52.3], [22.0, 52.0], [23.0, 51.3], [23.6, 50.7], [24.2, 50.1], [24.4, 49.6], [25.5, 48.3],
  [33, 48.3], [33, 56], [23.5, 56], [21.0, 55.0],
]

// World War II, the Eastern Front. Each line runs from the Gulf of Finland to the Black Sea; the
// Soviets hold the land east of it (EAST), the Germans the occupied land west of it (WEST, as far
// as 22°E). As the front stood at the end of each phase.
const FRONT = {
  '1943-07': [ // after the winter of 1942–43: Rzhev evacuated, the Kursk salient, the Mius, the Kuban bridgehead
    [29.9, 60.0], [30.1, 59.83], [30.75, 59.75], [31.05, 59.9], [31.6, 59.6], [32.15, 59.45], [31.8, 59.1], [31.45, 58.6], [31.5, 58.3],
    [31.7, 57.95], [31.3, 57.5], [31.0, 56.9], [30.3, 56.3], [30.9, 55.8], [32.4, 55.25], [33.3, 54.85], [34.3, 54.4], [34.6, 53.8],
    [35.5, 53.75], [36.3, 53.5], [37.0, 53.0], [36.5, 52.45], [35.3, 52.2], [34.5, 52.1], [34.6, 51.6], [35.3, 51.0], [36.0, 50.7],
    [36.5, 50.55], [37.0, 50.3], [36.9, 49.8], [37.1, 49.3], [38.0, 49.0], [38.6, 48.95], [39.4, 48.4], [39.1, 47.9], [38.95, 47.3],
    [38.5, 46.8], [38.0, 46.2], [37.9, 45.6], [37.75, 45.25], [38.0, 44.9], [37.8, 44.7], [37.8, 44.0],
  ],
  '1943-08': [ // Orel, Belgorod, Kharkov (23 August), Taganrog
    [29.9, 60.0], [30.1, 59.83], [30.75, 59.75], [31.05, 59.9], [31.6, 59.6], [32.15, 59.45], [31.8, 59.1], [31.45, 58.6], [31.5, 58.3],
    [31.7, 57.95], [31.3, 57.5], [31.0, 56.9], [30.3, 56.3], [30.9, 55.8], [32.4, 55.25], [33.0, 54.9], [33.2, 54.5], [34.0, 54.0],
    [34.5, 53.4], [34.6, 52.8], [34.4, 52.1], [34.4, 51.5], [34.8, 50.9], [35.2, 50.3], [35.6, 49.95], [36.2, 49.75], [36.9, 49.3],
    [37.6, 48.95], [38.3, 48.4], [38.5, 47.6], [38.4, 47.1], [38.0, 46.2], [37.9, 45.6], [37.75, 45.25], [38.0, 44.9], [37.8, 44.7], [37.8, 44.0],
  ],
  '1943-10': [ // Smolensk, Bryansk, the Donbas, the Dnieper reached; the Kuban and Zaporizhzhia cleared
    [29.9, 60.0], [30.1, 59.83], [30.75, 59.75], [31.05, 59.9], [31.6, 59.6], [32.15, 59.45], [31.8, 59.1], [31.45, 58.6], [31.5, 58.3],
    [31.7, 57.95], [31.3, 57.5], [30.9, 56.9], [30.2, 56.35], [29.9, 56.0], [30.3, 55.6], [30.9, 55.1], [31.3, 54.6], [31.6, 53.9],
    [31.4, 53.2], [31.0, 52.6], [30.8, 51.9], [30.5, 51.2], [30.45, 50.6], [30.7, 50.25], [31.5, 49.8], [32.6, 49.3], [33.4, 49.05],
    [34.0, 48.65], [34.7, 48.4], [35.2, 47.9], [34.6, 47.5], [34.5, 47.0], [34.4, 46.5], [33.8, 46.15], [34.7, 46.05], [35.3, 45.85],
    [35.9, 45.5], [36.6, 45.5], [37.0, 44.6], [37.5, 44.0],
  ],
  '1944-01': [ // Kyiv (6 November), Gomel, Zhytomyr, Kirovohrad; Crimea cut off
    [29.9, 60.0], [30.1, 59.83], [30.75, 59.75], [31.05, 59.9], [31.6, 59.6], [32.15, 59.45], [31.8, 59.1], [31.45, 58.6], [31.5, 58.3],
    [31.7, 57.95], [31.3, 57.5], [31.0, 56.9], [30.2, 56.35], [29.6, 55.9], [30.3, 55.3], [30.6, 54.7], [30.8, 54.0], [30.4, 53.2],
    [30.0, 52.5], [29.3, 52.0], [28.6, 51.5], [28.0, 50.8], [28.3, 50.0], [29.2, 49.6], [30.1, 49.5], [30.9, 49.25], [31.6, 49.5],
    [32.1, 49.3], [32.3, 48.6], [33.1, 48.2], [33.7, 47.85], [34.3, 47.4], [33.6, 46.95], [32.9, 46.7], [32.4, 46.55], [32.0, 46.45],
    [33.6, 46.25], [34.5, 46.05], [35.3, 45.85], [35.9, 45.5], [36.6, 45.5], [37.0, 44.6], [37.5, 44.0],
  ],
  '1944-03': [ // Leningrad freed (27 January); the Narva and the Panther Line; Rivne, Lutsk, Nikopol, Kryvyi Rih
    [28.05, 59.5], [28.2, 59.35], [27.7, 58.95], [27.6, 58.5], [27.9, 57.95], [28.5, 57.8], [28.6, 57.3], [29.0, 56.9], [29.3, 56.4],
    [29.6, 55.9], [30.3, 55.3], [30.6, 54.7], [30.8, 54.0], [29.9, 53.1], [29.6, 52.5], [28.6, 52.0], [27.5, 51.9], [26.5, 51.7],
    [25.6, 51.5], [25.1, 51.0], [25.1, 50.6], [25.6, 50.1], [26.6, 49.9], [27.5, 49.6], [28.5, 49.3], [29.5, 49.0], [30.5, 48.9],
    [31.5, 48.5], [32.5, 48.1], [33.2, 47.8], [33.0, 47.3], [33.3, 46.8], [32.6, 46.7], [32.0, 46.45], [33.6, 46.25], [34.5, 46.05],
    [35.3, 45.85], [35.9, 45.5], [36.6, 45.5], [37.0, 44.6], [37.5, 44.0],
  ],
  '1944-06': [ // right-bank Ukraine, Odessa (10 April) and Crimea (May) freed; the Belarus salient still German
    [28.05, 59.5], [28.2, 59.35], [27.7, 58.95], [27.6, 58.5], [27.9, 57.95], [28.5, 57.8], [28.6, 57.3], [29.0, 56.9], [29.3, 56.4],
    [29.6, 55.9], [30.3, 55.3], [30.6, 54.7], [30.8, 54.0], [29.9, 53.1], [29.6, 52.5], [28.6, 52.0], [27.5, 51.9], [26.5, 51.7],
    [25.6, 51.5], [25.0, 51.4], [24.9, 50.8], [25.2, 50.3], [25.4, 49.8], [25.3, 49.3], [24.8, 48.8], [24.6, 48.4], [25.1, 47.9],
    [26.0, 47.6], [26.7, 47.3], [27.4, 47.25], [28.3, 47.35], [28.8, 47.1], [29.4, 46.85], [29.6, 46.6], [30.1, 46.3], [30.2, 46.0],
    [30.5, 44.5], [37.5, 44.0],
  ],
  '1944-08': [ // Operation Bagration: Minsk, Vilnius, Lviv, the Vistula; Bessarabia (Jassy–Kishinev, August)
    [27.8, 59.6], [27.9, 59.3], [27.5, 58.95], [26.5, 58.4], [26.0, 57.9], [25.8, 57.0], [25.0, 56.7], [24.2, 56.5], [23.2, 56.3],
    [23.0, 55.5], [22.4, 54.9], [22.7, 54.4], [23.0, 53.9], [22.4, 53.4], [21.5, 53.0], [21.5, 52.6], [21.1, 52.3], [21.4, 52.0],
    [21.6, 51.7], [21.7, 51.3], [21.3, 50.6], [21.5, 50.0], [22.0, 49.7], [22.6, 49.4], [23.3, 49.0], [24.4, 48.0], [26.0, 45.0],
    [30, 44], [37.5, 44.0],
  ],
  '1944-10': [ // Estonia, Riga (13 October); Courland and Memel cut off; Debrecen and the Tisza
    [21.0, 59.9], [23.6, 57.4], [23.4, 57.05], [23.2, 56.7], [22.9, 56.4], [21.6, 56.35], [21.05, 56.15], [21.05, 55.95], [21.35, 55.6],
    [21.2, 55.35], [22.0, 55.05], [22.8, 54.4], [22.9, 54.0], [22.1, 53.6], [21.5, 53.0], [21.0, 52.7], [21.05, 52.3], [21.5, 52.0],
    [21.4, 51.6], [21.9, 51.0], [21.4, 50.6], [21.3, 50.25], [21.7, 49.9], [21.7, 49.4], [22.3, 48.6], [21.5, 48.0], [21.0, 47.6],
    [20.4, 47.2], [19.6, 46.9], [19.3, 46.4], [18.9, 45.9], [19.0, 44.0], [20, 42], [30, 42], [37.5, 44.0],
  ],
  '1944-12': [ // Budapest encircled (26 December); the Lake Balaton line
    [21.0, 59.9], [23.6, 57.4], [23.4, 57.05], [23.2, 56.7], [22.9, 56.4], [21.6, 56.35], [21.05, 56.15], [21.05, 55.95], [21.35, 55.6],
    [21.2, 55.35], [22.0, 55.05], [22.8, 54.4], [22.9, 54.0], [22.1, 53.6], [21.5, 53.0], [21.0, 52.7], [21.05, 52.3], [21.5, 52.0],
    [21.4, 51.6], [21.9, 51.0], [21.4, 50.6], [21.3, 50.25], [21.7, 49.9], [21.7, 49.4], [21.2, 48.4], [20.0, 48.2], [19.5, 48.1],
    [18.9, 47.9], [18.7, 47.8], [18.6, 47.4], [18.5, 47.2], [17.9, 46.9], [17.3, 46.7], [17.0, 46.3], [17.6, 45.95], [19.0, 44.0],
    [20, 42], [30, 42], [37.5, 44.0],
  ],
  '1945-02': [ // the Vistula–Oder offensive: Warsaw (17 January), Silesia, the Oder; Budapest (13 February)
    [21.0, 59.9], [23.6, 57.4], [23.4, 57.05], [23.2, 56.7], [22.9, 56.4], [21.6, 56.35], [21.05, 56.15], [21.0, 55.9], [21.2, 55.3],
    [20.9, 55.0], [20.7, 54.75], [20.4, 54.6], [20.3, 54.4], [19.9, 54.25], [19.4, 54.2], [18.9, 53.9], [18.7, 53.5], [17.5, 53.4],
    [16.6, 53.3], [15.6, 53.1], [14.9, 53.0], [14.6, 52.6], [14.6, 52.3], [14.7, 51.8], [15.0, 51.3], [16.0, 51.0], [16.8, 50.6],
    [17.9, 50.2], [18.6, 49.9], [19.0, 49.6], [19.8, 49.3], [20.3, 49.0], [19.5, 48.5], [18.8, 48.1], [18.6, 47.4], [18.5, 47.2],
    [17.9, 46.9], [17.3, 46.7], [17.0, 46.3], [17.6, 45.95], [19.0, 44.0], [20, 42], [30, 42], [37.5, 44.0],
  ],
  '1945-03': [ // Pomerania and Danzig; the Austrian border
    [21.0, 59.9], [23.6, 57.4], [23.4, 57.05], [23.2, 56.7], [22.9, 56.4], [21.6, 56.35], [21.05, 56.15], [21.0, 55.9], [21.2, 55.3],
    [20.9, 55.0], [20.7, 54.75], [20.4, 54.6], [20.0, 54.55], [19.6, 54.45], [18.9, 54.35], [18.6, 54.45], [18.3, 55.0], [14.3, 54.6],
    [14.3, 53.95], [14.6, 53.5], [14.4, 53.2], [14.6, 52.6], [14.6, 52.3], [14.7, 51.8], [15.0, 51.3], [16.0, 50.9], [16.8, 50.5],
    [17.6, 50.05], [18.4, 49.85], [19.0, 49.6], [19.8, 49.3], [19.0, 48.8], [18.4, 48.4], [17.9, 48.0], [16.9, 47.7], [16.4, 47.4],
    [16.1, 46.9], [16.6, 46.5], [17.6, 45.95], [19.0, 44.0], [20, 42], [30, 42], [37.5, 44.0],
  ],
  '1945-04': [ // Königsberg, Vienna (13 April), Brno; Berlin encircled; the Elbe at Torgau (25 April)
    [21.0, 59.9], [23.6, 57.4], [23.4, 57.05], [23.2, 56.7], [22.9, 56.4], [21.6, 56.35], [21.05, 56.15], [20.0, 56.0], [13.6, 55.0],
    [12.8, 54.4], [13.0, 53.6], [12.5, 53.1], [12.3, 52.7], [12.4, 52.4], [12.2, 52.0], [12.6, 51.75], [13.0, 51.55], [13.3, 51.35],
    [13.9, 51.2], [14.5, 51.15], [15.0, 50.9], [16.0, 50.7], [17.0, 50.4], [17.6, 49.9], [17.4, 49.4], [16.6, 49.2], [16.2, 48.8],
    [15.9, 48.4], [15.5, 48.0], [15.6, 47.3], [16.0, 46.8], [16.4, 46.5], [17.6, 45.95], [19.0, 44.0], [20, 42], [30, 42], [37.5, 44.0],
  ],
}
// The phases, [from, to, front].
const PHASES = [
  ['1943-03', '1943-07', '1943-07'], ['1943-08', '1943-08', '1943-08'], ['1943-09', '1943-10', '1943-10'], ['1943-11', '1944-01', '1944-01'],
  ['1944-02', '1944-03', '1944-03'], ['1944-04', '1944-06', '1944-06'], ['1944-07', '1944-08', '1944-08'], ['1944-09', '1944-10', '1944-10'],
  ['1944-11', '1944-12', '1944-12'], ['1945-01', '1945-02', '1945-02'], ['1945-03', '1945-03', '1945-03'], ['1945-04', '1945-04', '1945-04'],
]
// The land east of a front line (closed round the far side of the Soviet Union), and the land west of it to 22°E.
const east = (line) => [...line, [42, 40], [70, 40], [70, 75], [line[0][0], 75]]
const west = (line) => [...line, [28, 43], [22, 44], [22, line[0][1]]]

// Transnistria, between the Dniester and the Southern Bug: Romanian-run from 1941 to 1944 (blank in the source).
const TRANSNISTRIA = [
  [27.5, 48.45], [28.3, 48.75], [29.25, 48.7], [30.0, 48.3], [30.8, 47.75], [31.3, 47.4], [31.95, 47.0], [31.95, 46.6], [30.8, 46.55],
  [30.25, 46.1], [29.7, 46.4], [29.6, 46.85], [29.0, 47.35], [28.3, 47.85], [27.8, 48.25],
]
// Yugoslavia freed by the Partisans and the Red Army by the end of 1944: Serbia, the Banat and Bačka, Macedonia, Montenegro.
const YUGOSLAVIA_EAST = [[18.8, 46.2], [23.1, 46.2], [23.1, 40.8], [18.4, 41.8], [18.5, 42.5], [19.0, 43.0], [19.3, 43.6], [19.3, 44.5], [19.1, 45.0], [19.0, 45.4]]


// The Western Front. The southern Netherlands (from September 1944); the east and north (April
// 1945; Holland itself held out until 5 May). Germany west of the Rhine (March 1945), and to the Elbe
// and the Mulde (April 1945).
const NETHERLANDS_SOUTH = [[3.3, 51.2], [3.3, 51.75], [4.6, 51.72], [5.5, 51.82], [5.9, 51.87], [6.05, 51.75], [5.95, 51.45], [5.85, 51.15], [6.1, 50.75], [5.6, 50.75]]
const NETHERLANDS_APR_1945 = [
  [3.3, 51.2], [3.3, 51.75], [4.6, 51.72], [5.5, 51.82], [5.6, 51.97], [5.6, 52.45], [5.1, 52.9], [5.0, 53.5], [7.3, 53.5], [7.3, 51.8], [6.1, 50.75], [5.6, 50.75],
]
const RHINE_WEST = [
  [5.8, 47.5], [7.6, 47.55], [7.8, 48.6], [8.3, 49.0], [8.45, 49.5], [8.3, 50.0], [7.6, 50.4], [7.3, 50.65], [7.15, 50.75], [7.05, 50.95],
  [6.8, 51.25], [6.6, 51.7], [6.2, 51.85], [5.8, 51.85],
]
const GERMANY_APR_1945 = [
  [6.0, 47.3], [6.0, 53.2], [7.5, 53.2], [8.8, 53.0], [10.0, 53.2], [10.6, 53.35], [11.5, 53.0], [12.0, 52.6], [12.2, 52.0], [12.8, 51.6],
  [12.9, 51.2], [12.7, 50.6], [12.3, 50.2], [13.0, 49.3], [13.8, 48.5], [12.5, 48.0], [12.0, 47.7], [10.5, 47.5], [9.5, 47.5],
]

// The southern Ryukyus, handed back to Japan on 15 May 1972.
const RYUKYU = [[122.9, 24.0], [131.4, 24.0], [131.4, 27.9], [122.9, 27.9]]

// The Soviet-backed Azerbaijan People's Government (Tabriz) and Republic of Mahabad, 1945–46.
const IRANIAN_AZERBAIJAN = [[44.0, 39.4], [48.0, 39.7], [48.4, 38.4], [48.9, 38.4], [49.0, 37.6], [48.6, 36.8], [48.3, 36.2], [47.2, 36.3], [46.5, 36.9], [45.5, 37.3], [44.8, 37.5], [44.0, 38.0]]
const MAHABAD = [[45.4, 37.2], [46.0, 37.2], [46.5, 36.85], [46.3, 36.3], [45.6, 36.3], [45.2, 36.6]]

// Wikidata ids of the occupiers.
const Q = {
  iraq: 'Q796', iran: 'Q794', kuwait: 'Q817', dprk: 'Q423', rok: 'Q884', israel: 'Q801', egyptKingdom: 'Q124943', egypt: 'Q79',
  uar: 'Q170468', palestine: 'Q219060', somalia: 'Q1045', argentina: 'Q414', germanEmpire: 'Q43287', belgium: 'Q31',
  romania: 'Q203493', greece: 'Q528546', poland: 'Q207272', ukrainePR: 'Q1508143', usa: 'Q30', japan: 'Q188712', japanPostwar: 'Q17',
  yugoslavPartisans: 'Q155198', ussr: 'Q15180',
}
const occupied = (occupier, qid) => ({ as: occupier, wikidata: qid, member: '' })

const FIXES = [
  // ── Persia, 1918–1921 ──
  // The source gives southern Persia to the British Empire (the South Persia Rifles were a British
  // force, not a government): it stayed Persian.
  ['Qajar Dynasty', 1918, 1921, { restore: 1922 }],

  // ── The Shatt al-Arab ──
  ['Qajar Dynasty', 1920, 1923, { draw: SHATT_EAST, wikidata: 'Q189326', member: '' }],
  ['Pahlavi Dynasty', 1924, 1978, { draw: SHATT_EAST, wikidata: 'Q207991', member: '' }],
  ['Islamic Republic of Iran', 1979, 1999, { draw: SHATT_EAST, wikidata: Q.iran, member: '' }],

  // ── Iran–Iraq War, September 1980 – August 1988 ──
  ['Islamic Republic of Iran', '1980-10', '1981-09', { draw: KHUZESTAN_1980, within: ['Islamic Republic of Iran', 1979], ...occupied('Iraqi Republic', Q.iraq) }], // Khorramshahr fell 26 October 1980
  ['Islamic Republic of Iran', '1981-10', '1982-03', { draw: KHUZESTAN_1981, within: ['Islamic Republic of Iran', 1979], ...occupied('Iraqi Republic', Q.iraq) }], // the siege of Abadan broken, 27 September 1981
  ['Islamic Republic of Iran', '1982-04', '1982-05', { draw: KHORRAMSHAHR_1982, within: ['Islamic Republic of Iran', 1979], ...occupied('Iraqi Republic', Q.iraq) }], // Khorramshahr retaken 24 May 1982
  ['Islamic Republic of Iran', '1980-10', '1982-06', { draw: QASR_E_SHIRIN, within: ['Islamic Republic of Iran', 1979], ...occupied('Iraqi Republic', Q.iraq) }], // Iraq pulled back to the border in June 1982
  ['Iraqi Republic', '1984-02', '1988-06', { draw: MAJNOON, within: ['Iraqi Republic', 1983], ...occupied('Islamic Republic of Iran', Q.iran) }], // retaken 25 June 1988
  ['Iraqi Republic', '1986-02', '1988-04', { draw: FAW, within: ['Iraqi Republic', 1983], ...occupied('Islamic Republic of Iran', Q.iran) }], // retaken 17 April 1988

  // ── Gulf War: Iraq invaded Kuwait on 2 August 1990 and was driven out on 26–28 February 1991 ──
  ['State of Kuwait', '1990-01', '1990-07', { restore: 1989 }],
  ['Iraqi Republic', '1991-01', '1991-02', { restore: 1990 }],

  // ── Korean War, June 1950 – July 1953 ──
  ['Republic of Korea', '1950-06', '1950-06', { draw: KOREA_JUN_1950, within: ['Republic of Korea', 1949], ...occupied("Democratic People's Republic of Korea", Q.dprk) }], // Seoul fell 28 June
  ['Republic of Korea', '1950-07', '1950-07', { draw: KOREA_JUL_1950, within: ['Republic of Korea', 1949], ...occupied("Democratic People's Republic of Korea", Q.dprk) }],
  ['Republic of Korea', '1950-08', '1950-09', { draw: KOREA_AUG_1950, within: ['Republic of Korea', 1949], ...occupied("Democratic People's Republic of Korea", Q.dprk) }], // the Pusan Perimeter; Inchon 15 September
  ["Democratic People's Republic of Korea", '1950-10', '1950-11', { draw: KOREA_NOV_1950, within: ["Democratic People's Republic of Korea", 1949], ...occupied('Republic of Korea', Q.rok) }], // Pyongyang taken 19 October, abandoned 5 December
  ['Republic of Korea', '1951-01', '1951-02', { draw: KOREA_JAN_1951, within: ['Republic of Korea', 1949], ...occupied("Democratic People's Republic of Korea", Q.dprk) }], // Seoul lost 4 January, retaken 14 March 1951
  // From the spring of 1951 the front ran near the later armistice line.
  ["Democratic People's Republic of Korea", '1951-03', '1952-12', { restore: 1953 }],
  ['Republic of Korea', '1951-03', '1952-12', { restore: 1953 }],

  // ── Sinai and Gaza, 1900–1999 ──
  ['British Africa', 1900, 1921, { draw: SINAI, under: true, member: '(British Empire)', wikidata: null }],
  ['Kingdom of Egypt', 1922, '1953-05', { draw: SINAI, under: true, wikidata: Q.egyptKingdom, member: '' }],
  ['Republic of Egypt', '1953-06', '1956-10', { draw: SINAI, wikidata: Q.egypt, member: '' }], // the source has Israel in Sinai for all of 1956–57
  ['State of Israel', '1956-11', '1957-02', { draw: SINAI, wikidata: Q.israel, member: '' }], // the Suez Crisis: Israel took Sinai and Gaza, and left in March 1957
  ['Republic of Egypt', '1957-03', '1958-01', { draw: SINAI, wikidata: Q.egypt, member: '' }],
  ['United Arab Republic', '1958-02', '1967-05', { draw: SINAI, wikidata: Q.uar, member: '' }],
  ['State of Israel', '1967-06', '1979-04', { draw: SINAI, under: true, wikidata: Q.israel, member: '' }], // the Six-Day War
  ['Arab Republic of Egypt', '1979-05', 1999, { draw: SINAI, under: true, wikidata: Q.egypt, member: '' }], // El Arish handed back 26 May 1979
  ['State of Israel', '1982-01', '1982-04', { restore: 1981 }], // the last of Sinai handed back 25 April 1982
  // The Six-Day War was in June 1967: the source starts Israel's new lines in January.
  ['United Arab Republic', '1967-01', '1967-05', { restore: 1966 }],
  ['Kingdom of Jordan', '1967-01', '1967-05', { restore: 1966 }],
  ["Ba'athist Syria", '1967-01', '1967-05', { restore: 1966, as: 'Syria' }],
  // Gaza: Egyptian-run 1948–67 (bar the Suez Crisis), Israeli 1967–94, the Palestinian Authority's from May 1994.
  ['Ottoman Empire', 1900, '1917-10', { draw: GAZA, under: true, wikidata: 'Q12560', member: '' }], // Gaza fell to the British in November 1917
  ['Kingdom of Egypt', '1948-05', '1953-05', { draw: GAZA, wikidata: Q.egyptKingdom, member: '' }],
  ['Republic of Egypt', '1953-06', '1956-10', { draw: GAZA, wikidata: Q.egypt, member: '' }],
  ['State of Israel', '1956-11', '1957-02', { draw: GAZA, wikidata: Q.israel, member: '' }],
  ['Republic of Egypt', '1957-03', '1958-01', { draw: GAZA, wikidata: Q.egypt, member: '' }],
  ['United Arab Republic', '1958-02', '1967-05', { draw: GAZA, wikidata: Q.uar, member: '' }],
  ['State of Israel', '1967-06', '1994-04', { draw: GAZA, wikidata: Q.israel, member: '' }],
  ['Palestine', '1994-05', 1999, { draw: GAZA, wikidata: Q.palestine, member: '' }], // Gaza–Jericho Agreement, 4 May 1994

  // ── Lebanon, 1982–2000 ──
  // Israel invaded on 6 June 1982; the source has its zone only in 1983–86.
  ['Lebanon', '1983-01', '1986-12', { restore: 1987 }],
  ['Lebanon', '1982-06', '1983-08', { draw: LEBANON_1982, within: ['Lebanon', 1987], ...occupied('State of Israel', Q.israel) }],
  ['Lebanon', '1983-09', '1985-05', { draw: LEBANON_AWALI, within: ['Lebanon', 1987], ...occupied('State of Israel', Q.israel) }],
  ['Lebanon', '1985-06', 1999, { draw: LEBANON_ZONE, within: ['Lebanon', 1987], ...occupied('State of Israel', Q.israel) }], // until 24 May 2000

  // ── Ogaden War ──
  ['Ethiopia', '1977-08', '1978-02', { draw: OGADEN, within: ['Ethiopia', 1976], ...occupied('Somali Democratic Republic', Q.somalia) }], // Somalia withdrew 9 March 1978

  // ── Falklands War ──
  ['British Colonial Empire', 1833, 1999, { draw: FALKLANDS, under: true, member: '(British Empire)', wikidata: null }],
  ['Argentine Republic', '1982-04', '1982-05', { draw: FALKLANDS, wikidata: Q.argentina, member: '' }], // invaded 2 April, surrendered 14 June 1982
  // ── Okinawa ──
  ['Japan', '1972-05', '1972-12', { draw: RYUKYU, wikidata: Q.japanPostwar, member: '' }],

  // ── World War I ──
  // Germany overran Belgium in August–October 1914 (Antwerp fell 10 October); the Belgian army held the Yser until the end.
  ['Kingdom of Belgium', '1914-10', '1918-10', { restore: 1913, ...occupied('German Empire', Q.germanEmpire) }],
  ['Kingdom of Belgium', '1914-10', '1918-10', { draw: YSER, within: ['Kingdom of Belgium', 1913] }],
  // Romania after the fall of Bucharest (December 1916): Moldavia, until the Central Powers' peace
  // (May 1918) and the armistice; Bessarabia joined it in April 1918. The source drops it in March 1917.
  ['Kingdom of Romania', '1917-03', '1918-10', { restore: 1917 }],
  ['Kingdom of Romania', '1918-04', '1918-10', { draw: BESSARABIA, within: ['Kingdom of Romania', 1920] }],

  // Germany became a republic on 9 November 1918; the source keeps the German Empire until 1920.
  ['German Empire', '1918-11', 1919, { rename: 'Weimar Republic', wikidata: 'Q41304' }],

  // ── Greco-Turkish War, May 1919 – October 1922 ──
  // The source has Greece in Anatolia for 1920–23 with one shape, landing too late and leaving too late.
  ['Ottoman Empire', 1919, '1923-09', { draw: WEST_ANATOLIA, within: ['Ottoman Empire', 1914] }],
  ['Republic of Turkey', '1923-10', '1923-12', { draw: WEST_ANATOLIA, within: ['Republic of Turkey', 1924] }],
  ['Ottoman Empire', '1919-05', '1920-06', { draw: SMYRNA_ZONE, within: ['Ottoman Empire', 1914], ...occupied('Kingdom of Greece', Q.greece) }], // landed at Smyrna 15 May 1919
  ['Ottoman Empire', '1920-07', '1921-06', { draw: ANATOLIA_1920, within: ['Ottoman Empire', 1914], ...occupied('Kingdom of Greece', Q.greece) }],
  ['Ottoman Empire', '1921-07', '1922-08', { draw: ANATOLIA_1921, within: ['Ottoman Empire', 1914], ...occupied('Kingdom of Greece', Q.greece) }], // the Turkish offensive began 26 August 1922
  ['Ottoman Empire', '1920-07', '1922-10', { draw: EAST_THRACE, within: ['Ottoman Empire', 1914], ...occupied('Kingdom of Greece', Q.greece) }], // handed over after the Mudanya armistice

  // ── Polish–Soviet War, February 1919 – October 1920 ──
  ['Second Polish Republic', '1919-04', '1920-06', { draw: VILNIUS_1919, within: ['Second Polish Republic', 1923] }], // Vilnius taken 19–21 April 1919
  ['Second Polish Republic', '1919-07', '1920-06', { draw: EAST_GALICIA, within: ['Second Polish Republic', 1923] }], // East Galicia, from the West Ukrainians (July 1919)
  ['Second Polish Republic', '1919-08', '1920-06', { draw: BEREZINA_1919, wikidata: Q.poland, member: '' }], // Minsk taken 8 August 1919
  ['Second Polish Republic', '1919-08', '1920-06', { restore: 1920, within: ['Second Polish Republic', 1923] }],
  ["Ukrainian People's Republic", '1920-05', '1920-05', { draw: RIGHT_BANK_1920, wikidata: Q.ukrainePR, member: '' }], // Kyiv, 7 May – 13 June 1920
  ['Second Polish Republic', '1920-07', '1920-07', { draw: SOVIET_JUL_1920, within: ['Second Polish Republic', 1923], ...occupied('Soviet Russia', null) }],
  ['Second Polish Republic', '1920-08', '1920-08', { draw: SOVIET_AUG_1920, within: ['Second Polish Republic', 1923], ...occupied('Soviet Russia', null) }], // the Battle of Warsaw, 12–25 August
  ['Second Polish Republic', '1920-09', '1920-09', { draw: SOVIET_JUL_1920, within: ['Second Polish Republic', 1923], ...occupied('Soviet Russia', null) }], // the Niemen, late September; armistice 12 October

  // ── World War II: Romania, Hungary and Finland ──
  // Romania kept Bessarabia and ran Transnistria (Odessa) until the Soviets came; the source drops
  // both at the start of 1944 and leaves Transnistria blank. Hungary was occupied by Germany in
  // March 1944 but stayed a state, fighting on to April 1945: the source drops it.
  ['Kingdom of Romania', '1941-10', '1944-03', { draw: TRANSNISTRIA, under: true, wikidata: Q.romania, member: '' }], // Odessa fell 16 October 1941
  ['Kingdom of Romania', '1944-01', '1944-08', { restore: 1943 }],
  ['Kingdom of Hungary', '1944-01', '1945-04', { restore: 1943 }],

  // ── World War II: the Eastern Front, March 1943 – April 1945 ──
  ...PHASES.flatMap(([from, to, front]) => {
    const line = FRONT[front]
    const fixes = [['Union of Soviet Socialist Republics', from, to, { draw: east(line), within: ['Union of Soviet Socialist Republics', 1946] }]]
    if (from < '1944-09') fixes.push(['Nazi Germany', from, to, { draw: west(line), within: ['Nazi Germany', 1942] }])
    if (from >= '1944-07') fixes.push(['Republic of Poland', from, to, { draw: east(line), within: ['Republic of Poland', 1946] }]) // the Lublin government
    if (from >= '1944-09') {
      fixes.push(['Hungary', from, to, { draw: east(line), within: ['Hungary', 1946] }]) // the Debrecen government
      fixes.push(['Czechoslovakia', from, to, { draw: east(line), within: ['Czechoslovakia', 1946] }])
    }
    if (from >= '1945-04') fixes.push(['Second Republic of Austria', from, to, { draw: east(line), within: ['Second Republic of Austria', 1946] }])
    return fixes
  }),
  // Finland held East Karelia until the Soviet offensive of June 1944.
  ['Republic of Finland', '1943-01', '1944-05', { restore: 1943 }],

  // ── World War II: the Balkans, 1944–45 ──
  ['Kingdom of Romania', '1944-09', '1945-04', { restore: 1945 }], // changed sides 23 August 1944; Northern Transylvania freed by 25 October
  ['Kingdom of Bulgaria', '1944-10', '1945-04', { restore: 1945 }], // changed sides 9 September 1944, and left Macedonia and Thrace
  ['Kingdom of Greece', '1944-10', '1945-04', { restore: 1945 }], // Athens freed 12 October 1944
  ['Socialist Federal Republic of Yugoslavia', '1944-10', '1945-04', { draw: YUGOSLAVIA_EAST, within: ['Socialist Federal Republic of Yugoslavia', 1946], ...occupied('Yugoslav Partisans', Q.yugoslavPartisans) }], // Belgrade freed 20 October 1944


  // ── World War II: the Western Front ──
  ['Kingdom of Belgium', '1944-09', '1945-04', { restore: 1946 }], // Brussels freed 3 September 1944
  ['Luxembourg', '1944-09', '1945-04', { restore: 1946 }],
  ['Netherlands', '1944-10', '1945-03', { draw: NETHERLANDS_SOUTH, within: ['Netherlands', 1946] }],
  ['Netherlands', '1945-04', '1945-04', { draw: NETHERLANDS_APR_1945, within: ['Netherlands', 1946] }],
  ...[['United Kingdom', '1945-03'], ['United States of America', '1945-03'], ['French Fourth Republic', '1945-03']]
    .map(([zone, from]) => [zone, from, from, { draw: RHINE_WEST, within: [zone, 1945] }]),
  ...['United Kingdom', 'United States of America', 'French Fourth Republic'].map((zone) => [zone, '1945-04', '1945-04', { draw: GERMANY_APR_1945, within: [zone, 1945] }]), // the 1945 zones (from 1946 the source draws the British zone as American too)
  // World War II in Asia and the Pacific, the Chinese civil war: fronts-pacific.mjs, fronts-china.mjs.
  // Iran: the Soviets left the north in May 1946 (the source keeps them all year), leaving two
  // short-lived states behind them, overrun by Iran in December 1946.
  ['Pahlavi Dynasty', '1946-06', '1946-12', { restore: 1941 }],
  ["Azerbaijan People's Government", '1945-12', '1946-11', { draw: IRANIAN_AZERBAIJAN, within: ['Pahlavi Dynasty', 1941], wikidata: null, member: '' }],
  ['Republic of Mahabad', '1946-01', '1946-11', { draw: MAHABAD, within: ['Pahlavi Dynasty', 1941], wikidata: null, member: '' }],
]

// An outline cut to a state's shape (`within`) needn't also be kept to land: kept to the Natural
// Earth coast, it would leave a sliver of the state along the source's own coastline.
export default FIXES.map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
