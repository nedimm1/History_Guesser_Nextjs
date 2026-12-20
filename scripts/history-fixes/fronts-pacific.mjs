// World War II in Asia and the Pacific outside China, December 1941 – September 1945, month by
// month, in scripts/history-fixes.mjs format: [name, from, to, action].
//
// The source has one Japanese empire for 1942–44, drawn as it stood in mid-1942, and its 1945 rows
// leave most of the Allied comeback out. Here: the Japanese conquests (Hong Kong, Malaya and
// Singapore, the Philippines, Borneo, the Dutch East Indies, Burma, New Guinea and the Solomons, the
// Aleutians), Imphal and Kohima, the Allied comeback (Guadalcanal, New Guinea, Bougainville and New
// Britain, Burma, the Philippines, Borneo, Okinawa), the coup in Indochina and the surrender. Each
// phase is drawn as it stood at the end of its last month. Mainland China, Manchuria and Korea are
// left as they are. Islands too small to show at map scale (Wake, the Gilberts, the Marshalls,
// Saipan, Iwo Jima, Corregidor) are left out.
//
// Applied after all the other late fixes, so it first resets what it redraws: Japan and the
// colonies are erased from the islands and Burma for December 1941 – August 1945, then the phases are
// drawn into the gap, each cut to a colony's 1941 shape (the latest phase first, every earlier one
// only filling what is left, down to the colonies as they were in 1941). Occupied land is drawn as
// the occupier, as in wars-1900s.mjs. Land retaken is drawn as its pre-war owner, the Territory of
// Papua and New Guinea from 1943 as Australia (as the source does).
//
// Sources: the Wikipedia articles on the Malayan, Philippines (1941–42 and 1944–45), Dutch East
// Indies, Burma (1942–43, 1944, 1944–45), New Guinea, Kokoda Track, Guadalcanal, New Georgia,
// Bougainville, New Britain, Aleutian Islands, Mariana Islands, Borneo (1945) and Okinawa campaigns,
// the battles of Imphal and Kohima, the Japanese coup in French Indochina, Saharat Thai Doem and the
// Thai annexation of the northern Malay states (1943); the West Point atlas maps of the Pacific War.

// ── Outlines ([lon, lat] corners) ──

const box = (w, s, e, n) => [[w, s], [e, s], [e, n], [w, n]]

// Where Japan and the colonies are erased first: the Malay world, the Philippines, New Guinea and the Solomons (not
// Palau or the Carolines, Japanese before the war, nor Taiwan and Hainan).
const ERASE_SEA = [[94.5, -11.5], [163.5, -11.5], [163.5, 0.5], [131.5, 0.5], [131.5, 4.8], [127.5, 4.8], [127.5, 21.3], [116, 21.3], [116, 7.6], [94.5, 7.6]]

// British Malaya, Singapore and British Borneo (Sarawak, Brunei, North Borneo, Labuan).
const BRITISH_SEA = box(99.5, 0.5, 119.5, 7.6)
const BRITISH_MALAYA = box(99.5, 0.5, 105, 7.6)
const BRITISH_BORNEO = box(108.5, 0.5, 119.5, 7.6)
const HONG_KONG = box(113.8, 22.15, 114.45, 22.57)
// Malaya north of the Kampar–Kuantan line (end of December 1941), Sarawak and Brunei (Kuching fell
// 24 December), and all but Singapore island (the British crossed to it on 31 January 1942).
const MALAYA_DEC_1941 = [[99.5, 4.2], [101.2, 4.3], [101.8, 4.3], [102.5, 4.1], [103.6, 3.95], [104, 3.95], [104, 7.6], [99.5, 7.6]]
const SARAWAK_BRUNEI = [[109, 0.5], [115.9, 0.5], [115.9, 4.3], [115.6, 4.8], [115.4, 5.3], [114.9, 5.6], [109, 5.6]]
const BRITISH_SEA_JAN_1942 = [[99.5, 7.6], [119.5, 7.6], [119.5, 0.5], [104.15, 0.5], [104.15, 1.47], [103.55, 1.47], [103.55, 0.5], [99.5, 0.5]]
// Perlis, Kedah (without Penang and Province Wellesley), Kelantan and Terengganu, handed to Thailand
// by Japan in October 1943.
const THAI_MALAY_STATES = [
  [99.5, 7.6], [104, 7.6], [104, 4.0], [103.4, 4.15], [102.9, 4.5], [102.5, 4.7], [101.9, 4.5], [101.6, 4.9], [101.7, 5.5], [101.55, 5.85],
  [101.55, 6.4], [100.95, 6.4], [100.95, 5.25], [100.5, 5.25], [100.45, 5.6], [99.5, 5.6],
]
// Brunei Bay: Labuan, Brunei, Seria and Miri, Beaufort (Australian landings 10 June 1945).
const BRUNEI_BAY = [[113.9, 4.25], [114.6, 4.0], [115.6, 4.4], [115.9, 5.0], [116.1, 5.6], [115.7, 5.9], [115.0, 5.5], [114.4, 4.8]]

// The Dutch East Indies, island group by island group: Sumatra; Java, the Lesser Sundas and Timor;
// Borneo; Celebes; the Moluccas; New Guinea. (Reset as one row, mapshaper loses whole islands when
// a Japanese conquest is cut out of it: New Guinea vanished when Borneo was taken.)
const DUTCH_SUMATRA = [[94.5, 6.5], [108.6, 6.5], [108.6, -5.95], [105.8, -5.95], [105.8, -6.3], [94.5, -6.3]]
const DUTCH_JAVA = [[94.5, -11.5], [127.5, -11.5], [127.5, -7.6], [119.5, -7.6], [116, -5.2], [108.6, -5.2], [108.6, -5.95], [105.8, -5.95], [105.8, -6.3], [94.5, -6.3]]
const DUTCH_BORNEO_ALL = [[108.6, 6.5], [108.6, -5.2], [116, -5.2], [118.4, -3.0], [119.1, -1.0], [119.1, 2.0], [118.6, 6.5]]
const DUTCH_CELEBES = [
  [118.6, 6.5], [125.3, 6.5], [125.3, -1.0], [124.0, -1.5], [124.0, -3.5], [124.5, -6.5], [124.5, -7.6], [119.5, -7.6], [116, -5.2], [118.4, -3.0],
  [119.1, -1.0], [119.1, 2.0],
]
const DUTCH_MOLUCCAS = [[125.3, 6.5], [130.85, 6.5], [130.85, -11.5], [127.5, -11.5], [127.5, -7.6], [124.5, -7.6], [124.5, -6.5], [124.0, -3.5], [124.0, -1.5], [125.3, -1.0]]
const DUTCH_NEW_GUINEA = [[130.85, -11.5], [141.2, -11.5], [141.2, 6.5], [135.1, 6.5], [135.1, -4.3], [130.85, -4.3]]
const DUTCH_VOGELKOP = box(130.85, -4.3, 135.1, 6.5)
// January 1942: Tarakan, Balikpapan and Pontianak (Dutch Borneo north of Balikpapan), Manado and
// Kendari on Celebes.
const DUTCH_BORNEO_NORTH = box(108, -1.4, 119.05, 4.5)
const MINAHASA = box(123, 0.2, 125.5, 4.8)
const KENDARI = box(121.4, -4.7, 123.5, -3.3)
// February 1942: all Borneo (Banjarmasin 10 February) and Celebes (Makassar 9 February), Ambon,
// Bali (19 February), Palembang, Lampung, Bangka and Billiton.
const DUTCH_BORNEO = box(108, -4.6, 119.05, 4.5)
const CELEBES = [[118.6, -7.5], [122, -7.5], [124.15, -5.0], [124.15, -1.6], [125.5, -1.1], [125.6, 4.8], [120, 2.0], [119.3, 1.0], [119.35, -1.0], [118.6, -2.4]]
const AMBON = box(127.9, -3.85, 128.4, -3.5)
const DUTCH_TIMOR = box(123.3, -10.5, 125.3, -8.9)
const BALI = box(114.45, -8.9, 115.75, -8.0)
const SOUTH_SUMATRA = [[104.3, -1.2], [109, -1.2], [109, -5.5], [106.2, -5.5], [105.92, -5.8], [105.6, -6.2], [104.2, -6.2], [104.0, -4.5], [103.3, -3.3], [103.4, -2.3]]
// March 1942: Java (the Dutch surrendered on 8 March) and Sumatra, the Lesser Sundas and the Moluccas.
const INDIES_WEST = box(94.5, -11.5, 130.7, 6.5)
// Dutch New Guinea: the Vogelkop and Bomberai, the north coast with Biak and Yapen, Hollandia
// (April 1942), and the Kai, Aru and Tanimbar islands (July 1942). Merauke and the south stayed Dutch.
const VOGELKOP = box(130.7, -4.3, 135.1, 0.5)
const BIAK = box(135.1, -1.35, 136.35, -0.55)
const SARMI = [[135.2, -1.38], [137.5, -1.38], [137.7, -1.2], [139.6, -1.2], [139.6, -2.45], [138.5, -2.4], [137, -2.7], [135.2, -3.6]]
const HOLLANDIA = [[139.6, -1.2], [141.2, -1.2], [141.2, -3.0], [139.6, -2.45]]
const KAI_ARU = box(130.7, -8.5, 135, -5.0)
// Allied landings: Noemfoor (2 July 1944), Sansapor (30 July 1944), Tarakan (1 May 1945), Balikpapan (1 July 1945).
const NOEMFOOR = box(134.5, -1.3, 135.0, -0.85)
const SANSAPOR = box(131.85, -0.65, 132.45, -0.25)
const TARAKAN = box(117.45, 3.2, 117.75, 3.48)
const BALIKPAPAN = box(116.65, -1.4, 117.15, -0.95)

// Portuguese Timor (Dili, 20 February 1942); Timor and Singapore island, drawn on land as
// Japan's: the source's pre-war shapes leave parts of them blank.
const PORTUGUESE_TIMOR = box(123.9, -9.6, 127.4, -8.0)
const TIMOR = [[123.55, -10.5], [125.3, -10.5], [127.4, -8.9], [127.4, -8.3], [126.0, -8.4], [125.4, -8.45], [124.9, -8.85], [123.55, -9.9]]
const SINGAPORE = box(103.6, 1.26, 104.1, 1.48)

// The Philippines.
const PHILIPPINES = box(116, 4.4, 127.5, 21.3)
// Reset in three: Luzon, the Visayas with Mindoro and Palawan, Mindanao with Sulu.
const LUZON_LINE = [[127.5, 12.9], [124.5, 12.75], [124.1, 12.55], [123.85, 12.45], [122.6, 13.15], [122.2, 13.0], [121.75, 13.05], [121.6, 13.45], [121.0, 13.62], [120.0, 13.95], [116, 13.95]]
const MINDANAO_LINE = [[116, 7.7], [122.0, 8.2], [123.3, 8.85], [124.3, 9.0], [124.9, 9.55], [125.4, 9.85], [125.4, 10.6], [127.5, 10.6]]
const PH_LUZON = [[116, 21.3], [127.5, 21.3], ...LUZON_LINE]
const PH_VISAYAS = [...LUZON_LINE, ...MINDANAO_LINE]
const PH_MINDANAO = [[116, 4.4], [127.5, 4.4], ...[...MINDANAO_LINE].reverse()]
// Luzon: its southern coast past Bicol, keeping out Mindoro, Marinduque and Samar.
const LUZON_SOUTH = [[124.5, 14.4], [124.5, 12.75], [124.1, 12.55], [123.85, 12.45], [122.6, 13.15]]
// December 1941: northern Luzon (Lingayen, 22 December) and the south-east (Legaspi, Lamon Bay); Davao.
const NORTH_LUZON_DEC_1941 = [[119.5, 15.55], [120.6, 15.6], [121, 15.5], [121.4, 15.7], [122.6, 15.9], [122.6, 21.3], [119.5, 21.3]]
const SOUTHEAST_LUZON_DEC_1941 = [[121.55, 14.5], [122.3, 14.4], ...LUZON_SOUTH, [121.55, 13.8]]
const DAVAO = box(125, 6.0, 126.6, 7.9)
// January–March 1942: Luzon but Bataan (the Orion–Bagac line) and Corregidor; April: Luzon (Bataan
// fell 9 April), Cebu and Panay. All the islands surrendered in May.
const LUZON = [[119.5, 21.3], [122.6, 21.3], ...LUZON_SOUTH, [121.95, 13.6], [121.0, 13.55], [120.0, 13.9], [119.5, 13.9]]
const LUZON_BUT_BATAAN = [...LUZON, [119.5, 14.3], [120.62, 14.3], [120.62, 14.64], [119.5, 14.64]]
const PANAY = [[121.8, 10.4], [122.75, 10.4], [122.85, 10.9], [123.25, 11.3], [123.25, 12.0], [121.8, 12.0]]
const CEBU = [[123.25, 9.4], [123.55, 9.4], [124.1, 10.25], [124.1, 11.3], [123.25, 11.3]]
// The return: eastern Leyte (20 October 1944), Leyte east of the mountains and southern Samar
// (November), Leyte and Samar (December), south-western Mindoro (15 December), Mindoro (January 1945),
// the Lingayen beachhead to Clark Field (January), Manila, Bataan and Cavite (February).
const LEYTE_OCT_1944 = [[124.72, 10.6], [125.4, 10.6], [125.6, 11.45], [124.72, 11.45]]
const LEYTE_NOV_1944 = [[124.62, 10.0], [125.4, 10.0], [125.8, 11.8], [124.62, 11.65]]
const LEYTE_SAMAR = [[124.2, 10.25], [124.7, 10.25], [124.9, 9.9], [125.9, 9.9], [125.9, 12.75], [124.2, 12.75]]
const SOUTHWEST_MINDORO = box(120.85, 12.1, 121.4, 12.6)
const MINDORO = box(120.25, 12.1, 121.6, 13.55)
const LUZON_JAN_1945 = [[119.7, 14.85], [119.7, 16.45], [120.35, 16.5], [120.6, 16.2], [120.8, 16.05], [121, 15.85], [121.1, 15.5], [120.95, 15.05], [120.7, 14.85]]
const LUZON_FEB_1945 = [
  [119.7, 14.15], [119.7, 16.45], [120.35, 16.5], [120.6, 16.2], [120.8, 16.05], [121, 15.85], [121.15, 15.5], [121.15, 14.75], [121.05, 14.5],
  [121.2, 14.3], [120.95, 14.05], [120.6, 14.05],
]
// What Japan still held. March 1945: northern Luzon, the Sierra Madre east of Manila and the
// south-east, Bohol and eastern Negros, Mindanao but the Zamboanga peninsula (landing 10 March).
// April: the north (Baguio fell 26 April) and the Sierra Madre; Mindanao east of the Parang–Digos
// drive. May: the north beyond Balete Pass and Santa Fe; the hills behind Davao (taken 3 May). From
// June: the Cordillera (Kiangan, Bontoc), until Yamashita surrendered; a pocket in Mindanao.
const JAPAN_LUZON_MAR_1945 = [
  [119.5, 21.3], [122.6, 21.3], ...LUZON_SOUTH, [121.95, 13.6], [121.4, 13.75], [121.25, 13.9], [121.2, 14.2], [121.3, 14.45], [121.2, 14.75],
  [121.15, 15.5], [121, 15.85], [120.8, 16.05], [120.6, 16.2], [120.35, 16.5], [119.5, 16.5],
]
const JAPAN_LUZON_APR_1945 = [
  [119.5, 21.3], [122.6, 21.3], [122.3, 16.0], [121.8, 14.4], [121.25, 14.4], [121.2, 14.75], [121.15, 15.5], [121, 15.85], [120.9, 16.1],
  [120.7, 16.4], [120.45, 16.7], [119.5, 16.7],
]
const JAPAN_LUZON_MAY_1945 = [[119.5, 21.3], [122.6, 21.3], [122.6, 16.2], [121.6, 16.0], [121.2, 16.1], [120.95, 16.2], [120.7, 16.45], [120.45, 16.75], [119.5, 16.75]]
const CORDILLERA = [[120.65, 16.55], [121.05, 16.45], [121.45, 16.75], [121.5, 17.35], [121.2, 17.75], [120.85, 17.65], [120.7, 17.1]]
const BOHOL = [[123.8, 9.55], [124.65, 9.55], [124.65, 10.2], [124.0, 10.2], [123.8, 9.9]]
const EAST_NEGROS = [[122.85, 9.0], [123.4, 9.0], [123.4, 10.0], [123.1, 10.3], [122.85, 10.0]]
const MINDANAO_MAR_1945 = [[122.9, 5.5], [126.7, 5.5], [126.7, 10.4], [125.7, 10.4], [125.45, 9.9], [124.5, 9.0], [123.5, 8.85], [122.9, 8.3]]
const MINDANAO_APR_1945 = [[124.6, 5.5], [126.7, 5.5], [126.7, 10.4], [125.7, 10.4], [125.45, 9.9], [124.6, 9.0]]
const MINDANAO_MAY_1945 = [[125, 7.15], [125.6, 7.15], [126.1, 7.6], [126.1, 8.7], [125.6, 9.0], [125.1, 8.5], [124.9, 7.8]]
const MINDANAO_JUL_1945 = [[125.2, 7.3], [125.7, 7.4], [125.9, 8.0], [125.7, 8.5], [125.3, 8.3]]

// Guam (fell 10 December 1941; retaken 21 July – 10 August 1944), Attu and Kiska (June 1942 – May
// and July 1943). Okinawa: the north and centre (April 1945), to the Shuri line's fall (May), all (June).
const GUAM = box(144.5, 13.1, 145.1, 13.8)
const ATTU = box(172.4, 52.6, 173.4, 53.1)
const KISKA = box(177.2, 51.75, 177.75, 52.2)
const OKINAWA = box(127.6, 26.05, 128.4, 26.95)
const OKINAWA_APR_1945 = box(127.6, 26.27, 128.4, 26.95)
const OKINAWA_MAY_1945 = box(127.6, 26.17, 128.4, 26.95)

// Burma, cut to the later Union of Burma's shape (so the edges can run into India, China or Thailand).
// The whole country, for resetting it to the Raj (without the Mergui islands, British Colonial
// Empire in the source).
const BURMA = box(92, 9, 101.5, 29)
const BURMA_RESET = [[92, 29], [101.5, 29], [101.5, 9], [98.52, 9], [98.52, 13.3], [92, 13.3]]
// The Japanese conquest: Victoria Point (December 1941), Tenasserim to Moulmein (January 1942), to
// the Sittang (February), Rangoon, the delta and Prome–Toungoo (March), to Mandalay and Lashio (April).
const BURMA_DEC_1941 = box(97, 9, 100, 10.6)
const BURMA_JAN_1942 = box(96.9, 9, 100, 16.65)
const BURMA_FEB_1942 = [[96.85, 9], [100, 9], [100, 18.4], [97.5, 18.4], [97.0, 18.0], [96.9, 17.5], [96.85, 17.1]]
const BURMA_MAR_1942 = [[93.5, 9], [93.5, 17.5], [94.6, 17.6], [94.95, 18.3], [95.15, 18.65], [95.6, 18.7], [96.1, 18.75], [96.45, 18.95], [97.0, 19.1], [98.6, 19.0], [100, 19.0], [100, 9]]
const BURMA_APR_1942 = [
  [93.5, 9], [93.5, 18.6], [94.3, 18.6], [94.6, 19.6], [94.8, 20.6], [95.2, 21.3], [95.9, 21.6], [96.6, 21.9], [97.2, 22.4], [97.7, 22.95],
  [98.3, 23.3], [98.8, 23.5], [101.5, 23.5], [101.5, 9],
]
// What the British held in Burma from May 1942: the far north (Fort Hertz), the land west of the
// Chindwin and the Chin Hills (Tiddim, Falam, Haka), until the Japanese took Falam and Haka (November
// 1943); then the north and Tiddim; the Hukawng valley (Ledo road, March 1944); to the Mogaung
// valley (April–May); Kamaing and Mogaung (June); Myitkyina (3 August), Tamu and the Kabaw valley
// (August); Tiddim (October); Kalemyo, Falam, Haka and the railway to Pinwe (November); Bhamo, Katha,
// Kalewa and the Chindwin crossings (December 1944).
const BRITISH_BURMA_1942 = [
  [92, 29], [101.5, 29], [101.5, 26.6], [96.0, 26.6], [95.7, 26.0], [95.3, 25.4], [94.95, 24.9], [94.75, 24.5], [94.6, 24.2], [94.45, 23.65],
  [94.3, 23.2], [94.0, 23.3], [93.9, 22.8], [93.85, 22.3], [92, 22.3],
]
const BRITISH_BURMA_NOV_1943 = [
  [92, 29], [101.5, 29], [101.5, 26.55], [96.0, 26.55], [95.7, 26.0], [95.3, 25.4], [94.95, 24.9], [94.75, 24.5], [94.6, 24.2], [94.45, 23.65],
  [94.3, 23.35], [93.9, 23.35], [92, 23.3],
]
const BRITISH_BURMA_MAR_1944 = [[92, 29], [101.5, 29], [101.5, 26.5], [97.4, 26.5], [96.9, 26.3], [96.6, 26.1], [92, 26.1]]
const BRITISH_BURMA_APR_1944 = [[92, 29], [101.5, 29], [101.5, 26.3], [97.3, 26.3], [96.9, 25.9], [92, 25.9]]
const BRITISH_BURMA_JUN_1944 = [[92, 29], [101.5, 29], [101.5, 25.8], [97.6, 25.8], [97.3, 25.55], [97.0, 25.3], [96.5, 25.25], [95.0, 25.5], [92, 25.5]]
const BRITISH_BURMA_AUG_1944 = [[92, 29], [101.5, 29], [101.5, 24.85], [95.0, 24.85], [94.75, 24.5], [94.6, 24.2], [94.45, 23.9], [93.9, 23.75], [92, 23.75]]
const BRITISH_BURMA_OCT_1944 = [
  [92, 29], [101.5, 29], [101.5, 24.85], [95.0, 24.85], [94.75, 24.5], [94.6, 24.2], [94.45, 23.65], [94.1, 23.35], [93.6, 23.2], [92, 23.0],
]
const BRITISH_BURMA_NOV_1944 = [
  [92, 29], [101.5, 29], [101.5, 24.4], [94.75, 24.4], [94.6, 24.2], [94.45, 23.65], [94.3, 23.1], [94.1, 22.9], [94.0, 22.5], [92, 22.5],
]
const BRITISH_BURMA_DEC_1944 = [
  [92, 29], [101.5, 29], [101.5, 24.1], [97.8, 24.1], [96.5, 23.7], [95.8, 23.5], [95.2, 23.3], [94.6, 23.0], [94.3, 22.6], [94.0, 22.0], [92, 22.0],
]
// Northern Arakan: to Donbaik and Rathedaung in the first Arakan offensive (December 1942 – April
// 1943; lost again in May), Maungdaw and Buthidaung from January 1944, Rathedaung in December 1944.
const ARAKAN_DEC_1942 = [[92, 20.4], [92.95, 20.4], [93.15, 21.4], [93.3, 22.4], [92, 22.4]]
const ARAKAN_JAN_1944 = [[92, 20.75], [92.7, 20.75], [93.15, 21.4], [93.3, 22.4], [92, 22.4]]
const ARAKAN_DEC_1944 = [[92, 20.3], [93.0, 20.3], [93.3, 21.4], [93.4, 22.4], [92, 22.4]]
// What Japan still held in 1945: south of Akyab, Monywa, Shwebo and Namkham (January); of Ramree,
// the Irrawaddy bridgeheads and Lashio's approaches (February); of Meiktila, Mandalay (20 March) and
// Lashio (March); the delta, the Pegu Yomas and the east beside the Allied drive down the Sittang
// valley to Pegu (April); after Rangoon (3 May), the Pegu Yomas (until the breakout in July) and the
// land east of the Sittang with Moulmein, to the surrender.
const BURMA_JAN_1945 = [
  [93.5, 9], [93.5, 19.6], [93.9, 20.2], [94.2, 21.0], [94.2, 21.6], [95.1, 22.0], [95.6, 21.95], [95.95, 22.2], [96.1, 22.6], [96.4, 23.0],
  [97.0, 23.3], [97.9, 23.6], [98.5, 23.8], [101.5, 23.8], [101.5, 9],
]
const BURMA_FEB_1945 = [
  [93.5, 9], [93.5, 18.85], [93.95, 19.1], [94.05, 19.6], [94.3, 20.4], [94.6, 21.0], [94.9, 21.1], [95.5, 21.7], [95.95, 21.95], [96.2, 22.3],
  [96.6, 22.8], [97.2, 23.0], [97.8, 23.2], [98.4, 23.5], [101.5, 23.5], [101.5, 9],
]
const BURMA_MAR_1945 = [
  [93.5, 9], [93.5, 18.85], [93.95, 19.1], [94.05, 19.6], [94.3, 20.4], [94.6, 20.9], [94.9, 21.0], [95.4, 20.8], [95.85, 20.8], [96.1, 20.95],
  [96.35, 21.35], [96.6, 21.6], [97.1, 22.0], [97.6, 22.2], [98.5, 22.2], [101.5, 22.2], [101.5, 9],
]
const BURMA_APR_1945 = [
  [93.5, 9], [93.5, 18.6], [94.3, 18.75], [94.8, 18.95], [95.25, 19.25], [95.7, 19.2], [96.3, 18.9], [96.3, 17.6], [96.5, 17.4], [96.65, 17.8],
  [96.6, 19.0], [96.6, 20.0], [96.75, 20.7], [97.2, 21.1], [97.6, 21.3], [98.5, 21.6], [101.5, 21.6], [101.5, 9],
]
const BURMA_MAY_1945 = [
  [96.9, 9], [96.9, 17.15], [96.95, 17.5], [96.9, 18.0], [96.7, 18.8], [96.65, 19.5], [96.75, 20.4], [97.1, 21.0], [97.6, 21.3], [98.5, 21.6],
  [101.5, 21.6], [101.5, 9],
]
const PEGU_YOMAS = [[95.55, 17.8], [96.15, 17.7], [96.3, 18.3], [96.1, 19.0], [95.7, 19.0], [95.5, 18.5]]
// Kengtung and Mongpan, occupied by Thailand's Phayap Army (May 1942) and annexed (1943).
const KENGTUNG = [
  [98.4, 20.1], [98.9, 19.9], [99.6, 20.2], [100.1, 20.35], [100.6, 20.8], [101.2, 21.2], [101.2, 22.4], [100.2, 22.4], [99.6, 22.0], [99.1, 21.5],
  [98.9, 20.9], [98.5, 20.6],
]

// India: the Andaman (March 1942) and Nicobar (June 1942) islands; Manipur and the Naga Hills in the
// U-Go offensive: Ukhrul, Sangshak and the hills south of Imphal (March 1944), with Kohima and the
// road to Imphal cut (April–May), after Kohima was relieved (June; the Japanese were gone by August).
const ANDAMAN_NICOBAR = box(92, 6.5, 94.2, 14)
const ANDAMANS = box(92.1, 10.4, 93.2, 13.8)
const NICOBARS = box(92.6, 6.6, 94.0, 9.3)
const MANIPUR_MAR_1944 = [
  [93.95, 25.15], [94.3, 25.4], [94.7, 25.4], [95.0, 25.0], [95.0, 23.5], [93.4, 23.9], [93.6, 24.3], [93.85, 24.35], [94.1, 24.35], [94.2, 24.45],
  [94.15, 24.75], [94.05, 24.9],
]
const MANIPUR_APR_1944 = [
  [94.05, 25.68], [94.25, 25.78], [94.6, 25.8], [95.0, 25.6], [95.0, 23.5], [93.4, 23.9], [93.55, 24.3], [93.72, 24.5], [94.1, 24.35], [94.2, 24.45],
  [94.15, 24.75], [94.05, 24.9], [93.9, 25.0], [93.95, 25.3], [94.0, 25.5],
]
const MANIPUR_JUN_1944 = [
  [94.2, 25.3], [94.6, 25.45], [95.0, 25.3], [95.0, 23.5], [93.4, 23.9], [93.55, 24.3], [93.72, 24.5], [94.1, 24.35], [94.2, 24.45], [94.15, 24.75],
  [94.15, 25.0],
]

// French Indochina (without Guangzhouwan, east of 110°E).
const INDOCHINA = box(100, 8, 109.9, 23.6)

// New Guinea, the Bismarcks and the Solomons. The Territory of Papua and New Guinea (with
// Bougainville and Buka) and the British Solomon Islands Protectorate (from the Shortlands east).
// Reset island group by island group (see the Dutch East Indies): Papua and the New Guinea mainland,
// the Admiralties, the Bismarcks, Bougainville, the Solomons.
const MELANESIA = box(140.8, -12, 163.5, 0.5)
// Australia's New Guinea (from 1943), short of the Torres Strait islands (the source has a stray
// Australian piece on Noemfoor too).
const AUSTRALIAN_NEW_GUINEA = [[130.6, 0.5], [163.5, 0.5], [163.5, -12], [146, -12], [143.3, -9.3], [142.6, -9.3], [142.0, -9.2], [130.6, -9.2]]
const MAINLAND_NEW_GUINEA = [[140.8, -12], [155.3, -12], [155.3, -7.3], [154.3, -7.3], [154.3, -6.6], [148.2, -6.6], [148.2, -2.5], [140.8, -2.5]]
const ADMIRALTIES = box(140.8, -2.5, 148.2, 0.5)
const BISMARCK_ARCHIPELAGO = box(148.2, -6.6, 154.3, 0.5)
const NORTH_SOLOMONS = [[154.3, 0.5], [156.3, 0.5], [156.15, -6.4], [156.0, -6.75], [155.3, -7.3], [154.3, -7.3]]
const SOLOMONS = [[156.3, 0.5], [163.5, 0.5], [163.5, -12], [155.3, -12], [155.3, -7.3], [156.0, -6.75], [156.15, -6.4]]
// New Britain, New Ireland and New Hanover (Rabaul and Kavieng, 23 January 1942), then what Japan
// kept of them: east of Cape Gloucester and Arawe (December 1943), of Talasea (March 1944), of Cape
// Hoskins (May 1944), of Jacquinot Bay (November 1944), the Gazelle Peninsula behind the Open
// Bay–Wide Bay line (March 1945).
const BISMARCKS = box(148.25, -6.5, 153.5, -1.2)
const BISMARCKS_DEC_1943 = box(148.75, -6.6, 153.5, -1.2)
const BISMARCKS_MAR_1944 = box(150.2, -6.6, 153.5, -1.2)
const BISMARCKS_MAY_1944 = [[151.0, -6.6], [153.5, -6.6], [153.5, -1.2], [150.1, -1.2], [150.1, -3.0], [151.0, -4.3]]
const BISMARCKS_NOV_1944 = [[151.5, -6.6], [153.5, -6.6], [153.5, -1.2], [150.1, -1.2], [150.1, -3.0], [151.5, -4.4]]
const BISMARCKS_MAR_1945 = [[151.55, -4.4], [151.55, -4.75], [152.05, -5.4], [153.5, -5.4], [153.5, -1.2], [150.1, -1.2], [150.1, -3.0]]
// The Admiralties (April 1942 – March 1944).
const MANUS = box(146, -2.4, 147.9, -1.6)
// Bougainville and Buka (from April 1942); the Torokina perimeter (1 November 1943), the Australian
// advance to the west coast (from December 1944) and from the Soraken peninsula to the Mivo (May 1945).
const BOUGAINVILLE = box(154.35, -7.25, 156.15, -4.85) // with the Shortlands
const TOROKINA = box(154.95, -6.38, 155.25, -6.08)
const BOUGAINVILLE_JAN_1945 = [[154.8, -5.75], [155.4, -5.85], [155.45, -6.65], [155.2, -6.75], [154.9, -6.5]]
const BOUGAINVILLE_MAY_1945 = [[154.65, -5.5], [155.05, -5.55], [155.25, -5.95], [155.3, -6.3], [155.6, -6.65], [155.55, -6.95], [155.0, -6.95], [154.65, -6.3]]
// Guadalcanal (Japanese from July 1942; the Americans held the east from 7 August, the Japanese left
// in February 1943) and the New Georgia group (from October 1942; Munda fell 5 August 1943,
// Kolombangara and Vella Lavella were evacuated in October).
const GUADALCANAL = [[159.3, -10], [160.75, -10], [160.75, -9.55], [160.4, -9.3], [160.2, -9.2], [159.3, -9.2]]
const WEST_GUADALCANAL = box(159.3, -10, 160.0, -9.2)
const NEW_GEORGIA = box(156.2, -8.9, 158.15, -7.45)
const KOLOMBANGARA = box(156.2, -8.2, 157.3, -7.45)
// North-east New Guinea: Lae, Salamaua and Finschhafen (March 1942); the coast from Salamaua to the
// Dutch border, with Madang and Wewak (December 1942); after Lae and Salamaua (September 1943); after
// Finschhafen, Sattelberg and the Ramu valley (October–December 1943); after Sio (January 1944) and
// Saidor (February–March); Hansa Bay to Aitape after Hollandia, Aitape and Madang (April 1944); Wewak
// to the Sepik (June 1944); after the Australian advance from Aitape (November 1944, February 1945);
// the hills behind Wewak, taken on 11 May 1945.
const NG_SEA_EDGE = [[148.3, -5.4], [146.5, -4.4], [144.0, -3.0], [142.0, -2.4], [141.0, -2.4], [141.0, -3.3], [142.5, -3.9], [143.5, -4.3], [144.5, -4.6], [145.3, -5.3]]
const HUON_1942 = [[146.6, -6.55], [146.9, -6.85], [147.0, -7.2], [147.3, -7.2], [148.2, -6.4], [148.2, -5.4], [146.6, -5.4]]
const NEW_GUINEA_DEC_1942 = [...NG_SEA_EDGE, [145.8, -5.85], [146.4, -6.2], [146.8, -6.7], [146.9, -7.0], [147.0, -7.25], [147.3, -7.25], [148.3, -6.4]]
const NEW_GUINEA_SEP_1943 = [...NG_SEA_EDGE, [146.1, -6.0], [146.8, -6.35], [147.6, -6.5], [147.95, -6.7], [148.3, -6.7]]
const NEW_GUINEA_OCT_1943 = [...NG_SEA_EDGE, [145.8, -5.8], [146.5, -5.95], [147.1, -6.05], [147.55, -6.2], [148.3, -6.2]]
const NEW_GUINEA_JAN_1944 = [...NG_SEA_EDGE.slice(1), [145.8, -5.75], [146.3, -5.8], [146.95, -5.95], [147.1, -5.7]]
const NEW_GUINEA_FEB_1944 = [...NG_SEA_EDGE.slice(1), [145.8, -5.7], [146.35, -5.7], [146.35, -5.3]]
const NEW_GUINEA_APR_1944 = [[142.95, -2.9], [142.95, -3.55], [143.5, -4.3], [144.5, -4.6], [145.3, -5.1], [145.6, -4.9], [145.6, -4.4], [144.0, -3.0], [143.5, -2.9]]
const WEWAK_JUN_1944 = [[142.95, -2.9], [142.95, -3.55], [143.5, -4.3], [144.6, -4.2], [144.6, -3.6], [143.5, -2.9]]
const WEWAK_NOV_1944 = [[143.1, -2.9], [143.1, -3.6], [143.5, -4.3], [144.6, -4.2], [144.6, -3.6], [143.5, -2.9]]
const WEWAK_FEB_1945 = [[143.5, -2.9], [143.35, -3.6], [143.5, -4.3], [144.6, -4.2], [144.6, -3.6], [144.0, -3.2]]
const WEWAK_MAY_1945 = [[143.3, -3.65], [143.9, -3.65], [144.2, -3.9], [144.2, -4.2], [143.5, -4.3], [143.25, -3.95]]
// Papua: Buna, Gona and Kokoda (21–29 July 1942), down the Kokoda Track to Ioribaiwa (August–
// September), back to Kokoda (October), the Buna–Gona beachheads (November 1942 – January 1943).
const KOKODA = [[147.6, -8.4], [148.0, -8.3], [148.5, -8.6], [148.55, -8.9], [148.0, -9.0], [147.65, -9.0]]
const KOKODA_TRACK = [[147.6, -8.4], [148.0, -8.3], [148.5, -8.6], [148.55, -8.9], [148.0, -9.05], [147.65, -9.3], [147.45, -9.45], [147.35, -9.35], [147.55, -9.0]]
const BUNA_GONA = box(148.15, -8.8, 148.5, -8.55)

// ── Who's who ──

const Q = { japan: 'Q188712', usa: 'Q30', thailand: 'Q869' }
const JAPAN = { as: 'Empire of Japan', wikidata: Q.japan, member: '' }
const RAJ = { as: 'British Raj', wikidata: 'Q129286', member: '(British Empire)' }
const BRITISH = { as: 'British Colonial Empire', wikidata: 'Q8680', member: '(British Empire)' }
const DUTCH = { as: 'Dutch East Indies', wikidata: 'Q188161', member: '(Netherlands)' }
const AMERICAN = { as: 'United States of America', wikidata: Q.usa, member: '' }
const AUSTRALIAN = { as: 'Commonwealth of Australia', wikidata: 'Q408', member: '' }
const PORTUGUESE = { as: 'Estado Novo', wikidata: 'Q824489', member: '' }
const THAI = { as: 'Kingdom of Thailand', wikidata: Q.thailand, member: '' }
const FRENCH = { as: 'French Indochina', wikidata: 'Q185682', member: '(Vichy France)' }

// A draw cut to a pre-war territory's shape: [name, year] it is cut to, months, outline, who holds it.
const inside = (name, year) => (from, to, outline, who) => [name, from, to, { draw: outline, within: [name, year], ...who }]
const british = inside('British Colonial Empire', 1941)
const dutch = inside('Dutch East Indies', 1941)
const american = inside('United States of America', 1941)
const raj = inside('British Raj', 1941)
const burma = inside('Burma', 1950)
const indochina = inside('French Indochina', 1944)
const ryukyu = inside('Empire of Japan', 1941)

// Every phase is drawn `under` the rest (filling only land nobody holds yet), the last phase first:
// cutting each conquest out of the colony under it, mapshaper now and then loses whole islands of
// the colony's row (all Dutch New Guinea when Borneo was cut away; Bataan; western New Britain).
// mapshaper also drops a whole shape when an island in it is exactly an island of the shape it is
// cut by: Japan's conquests are cut to the colonies' own outlines and everything the Allies hold to
// those outlines and the coast, so that no island comes out the same in both.
const under = (fixes) => fixes.map(([name, from, to, act]) => [name, from, to, { ...(act.as === JAPAN.as ? {} : { sea: false }), ...act, under: true }]).reverse()

const FIXES = [
  // ── Reset: Japan and the colonies erased where they are redrawn, December 1941 – August 1945 ──
  ['Empire of Japan', '1941-12', '1945-08', { draw: ERASE_SEA, eraseFrom: ['Empire of Japan', 'British Colonial Empire', 'Dutch East Indies', 'United States of America', 'Estado Novo'], sea: true }],
  ['Commonwealth of Australia', '1941-12', '1945-08', { draw: AUSTRALIAN_NEW_GUINEA, eraseFrom: ['Commonwealth of Australia'], sea: true }],
  ['British Raj', '1941-12', '1945-08', { draw: BURMA_RESET, within: ['Burma', 1950], eraseFrom: ['British Raj', 'Empire of Japan'] }],
  ['British Raj', '1941-12', '1945-08', { draw: ANDAMAN_NICOBAR, within: ['British Raj', 1941], eraseFrom: ['British Raj', 'Empire of Japan'] }],
  // (wars-1900s.mjs's 1945 Raj keeps the Andamans through that cut: a plain box takes them off.)
  ['British Raj', '1945-01', '1945-08', { draw: box(92.1, 10.4, 93.2, 13.8), eraseFrom: ['British Raj'], sea: true }],
  indochina('1945-01', '1945-02', INDOCHINA, FRENCH), // the source has Japan in the south all through 1945
  indochina('1945-03', '1945-08', INDOCHINA, JAPAN), // Japan's coup, 9 March 1945
  ryukyu('1945-04', '1945-05', OKINAWA, JAPAN),
  ryukyu('1945-04', '1945-04', OKINAWA_APR_1945, AMERICAN), // landing 1 April 1945
  ryukyu('1945-05', '1945-05', OKINAWA_MAY_1945, AMERICAN), // Shuri, 29–31 May
  ryukyu('1945-06', '1945-08', OKINAWA, AMERICAN), // organised resistance ended 22 June

  // ── Hong Kong, Guam, the Aleutians, Imphal and Kohima: drawn over what is there ──
  british('1941-12', '1945-08', HONG_KONG, JAPAN), // fell 25 December 1941
  american('1941-12', '1944-07', GUAM, JAPAN), // retaken 21 July – 10 August 1944
  american('1942-06', '1943-04', ATTU, JAPAN), // retaken 11–30 May 1943
  american('1942-06', '1943-07', KISKA, JAPAN), // evacuated 28 July 1943
  raj('1944-03', '1944-03', MANIPUR_MAR_1944, JAPAN), // across the Chindwin 8 March; Sangshak 22–26 March
  raj('1944-04', '1944-05', MANIPUR_APR_1944, JAPAN), // Kohima besieged from 4 April
  raj('1944-06', '1944-06', MANIPUR_JUN_1944, JAPAN), // the Kohima–Imphal road reopened 22 June

  // ── The phases, from the pre-war colonies up: a later line is drawn over an earlier one ──
  ...under([
    // The pre-war colonies (island group by island group, see the Dutch East Indies outlines).
    british('1941-12', '1945-08', BRITISH_MALAYA, BRITISH),
    british('1941-12', '1945-08', BRITISH_BORNEO, BRITISH),
    ...[MAINLAND_NEW_GUINEA, ADMIRALTIES, BISMARCK_ARCHIPELAGO, NORTH_SOLOMONS].flatMap((group) => [
      british('1941-12', '1942-12', group, BRITISH),
      british('1943-01', '1945-08', group, AUSTRALIAN),
    ]),
    british('1941-12', '1945-08', SOLOMONS, BRITISH),
    ...[DUTCH_SUMATRA, DUTCH_JAVA, DUTCH_BORNEO_ALL, DUTCH_CELEBES, DUTCH_MOLUCCAS, DUTCH_VOGELKOP, DUTCH_NEW_GUINEA].map((group) => dutch('1941-12', '1945-08', group, DUTCH)),
    inside('Estado Novo', 1941)('1941-12', '1945-08', PORTUGUESE_TIMOR, PORTUGUESE),
    ...[PH_LUZON, PH_VISAYAS, PH_MINDANAO].map((group) => american('1941-12', '1945-08', group, AMERICAN)),
    burma('1941-12', '1945-08', BURMA_RESET, RAJ),
    raj('1941-12', '1942-05', NICOBARS, RAJ),
    raj('1941-12', '1942-02', ANDAMANS, RAJ),

    // ── Malaya, Singapore and British Borneo ──
    british('1941-12', '1941-12', MALAYA_DEC_1941, JAPAN), // landings at Kota Bharu and Singora, 8 December
    british('1941-12', '1941-12', SARAWAK_BRUNEI, JAPAN),
    british('1942-01', '1942-01', BRITISH_SEA_JAN_1942, JAPAN), // Kuala Lumpur 11 January; Sandakan 19 January
    british('1942-02', '1945-08', BRITISH_SEA, JAPAN), // Singapore fell 15 February 1942
    british('1943-10', '1945-08', THAI_MALAY_STATES, THAI), // handed to Thailand, 18 October 1943
    british('1945-06', '1945-08', BRUNEI_BAY, BRITISH), // Labuan and Brunei, 10 June 1945

    // ── The Dutch East Indies and Portuguese Timor ──
    dutch('1942-01', '1942-01', DUTCH_BORNEO_NORTH, JAPAN), // Tarakan 11 January, Balikpapan 24 January
    dutch('1942-01', '1942-01', MINAHASA, JAPAN), // Manado, 11 January
    dutch('1942-01', '1942-01', KENDARI, JAPAN), // 24 January
    dutch('1942-02', '1942-02', DUTCH_BORNEO, JAPAN),
    dutch('1942-02', '1942-02', CELEBES, JAPAN), // Makassar, 9 February
    dutch('1942-02', '1942-02', AMBON, JAPAN), // 3 February
    dutch('1942-02', '1942-02', DUTCH_TIMOR, JAPAN), // Kupang, 20 February
    dutch('1942-02', '1942-02', BALI, JAPAN), // 19 February
    dutch('1942-02', '1942-02', SOUTH_SUMATRA, JAPAN), // Palembang, 14–16 February
    dutch('1942-03', '1945-08', INDIES_WEST, JAPAN), // Java, 8 March; Sumatra, 28 March 1942
    dutch('1942-04', '1945-08', VOGELKOP, JAPAN), // Fakfak, Babo, Sorong, Manokwari, April 1942
    dutch('1942-04', '1944-05', BIAK, JAPAN), // landing 27 May 1944, airfields taken in June
    dutch('1942-04', '1945-08', SARMI, JAPAN),
    dutch('1942-04', '1944-03', HOLLANDIA, JAPAN), // landings 22 April 1944
    dutch('1942-08', '1945-08', KAI_ARU, JAPAN), // 30 July 1942
    dutch('1944-07', '1945-08', NOEMFOOR, DUTCH), // 2 July 1944
    dutch('1944-07', '1945-08', SANSAPOR, DUTCH), // 30 July 1944
    dutch('1945-05', '1945-08', TARAKAN, DUTCH), // 1 May 1945
    dutch('1945-07', '1945-08', BALIKPAPAN, DUTCH), // 1 July 1945
    inside('Estado Novo', 1941)('1942-02', '1945-08', PORTUGUESE_TIMOR, JAPAN), // Dili, 20 February 1942

    // ── The Philippines ──
    american('1941-12', '1941-12', NORTH_LUZON_DEC_1941, JAPAN), // Lingayen Gulf, 22 December
    american('1941-12', '1941-12', SOUTHEAST_LUZON_DEC_1941, JAPAN), // Legaspi 12 December, Lamon Bay 24 December
    american('1941-12', '1942-04', DAVAO, JAPAN), // 20 December
    american('1942-01', '1942-03', LUZON_BUT_BATAAN, JAPAN), // Manila, 2 January 1942
    american('1942-04', '1942-04', LUZON, JAPAN), // Bataan fell 9 April
    american('1942-04', '1942-04', PANAY, JAPAN), // 16 April
    american('1942-04', '1942-04', CEBU, JAPAN), // 10 April
    american('1942-05', '1945-02', PHILIPPINES, JAPAN), // Corregidor fell 6 May 1942; the southern islands surrendered in May
    american('1944-10', '1944-10', LEYTE_OCT_1944, AMERICAN), // landing 20 October 1944
    american('1944-11', '1944-11', LEYTE_NOV_1944, AMERICAN),
    american('1944-12', '1945-02', LEYTE_SAMAR, AMERICAN), // Ormoc 10 December, Palompon 25 December
    american('1944-12', '1944-12', SOUTHWEST_MINDORO, AMERICAN), // 15 December
    american('1945-01', '1945-02', MINDORO, AMERICAN),
    american('1945-01', '1945-01', LUZON_JAN_1945, AMERICAN), // Lingayen Gulf, 9 January 1945
    american('1945-02', '1945-02', LUZON_FEB_1945, AMERICAN), // Manila 3 February – 3 March; Corregidor 26 February
    american('1945-03', '1945-03', JAPAN_LUZON_MAR_1945, JAPAN),
    american('1945-03', '1945-03', BOHOL, JAPAN), // landing 11 April
    american('1945-03', '1945-04', EAST_NEGROS, JAPAN), // landing 26 April
    american('1945-03', '1945-03', MINDANAO_MAR_1945, JAPAN), // Zamboanga, 10 March
    american('1945-04', '1945-04', JAPAN_LUZON_APR_1945, JAPAN), // Baguio, 26 April
    american('1945-04', '1945-04', MINDANAO_APR_1945, JAPAN), // Parang, 17 April
    american('1945-05', '1945-05', JAPAN_LUZON_MAY_1945, JAPAN), // Balete Pass 13 May, Santa Fe 27 May
    american('1945-05', '1945-06', MINDANAO_MAY_1945, JAPAN), // Davao, 3 May
    american('1945-06', '1945-08', CORDILLERA, JAPAN), // Aparri 21 June; Yamashita surrendered 2 September
    american('1945-07', '1945-08', MINDANAO_JUL_1945, JAPAN),

    // ── Burma ──
    burma('1941-12', '1941-12', BURMA_DEC_1941, JAPAN), // Victoria Point, 15 December
    burma('1942-01', '1942-01', BURMA_JAN_1942, JAPAN), // Tavoy 19 January, Moulmein 31 January
    burma('1942-02', '1942-02', BURMA_FEB_1942, JAPAN), // the Sittang bridge, 23 February
    burma('1942-03', '1942-03', BURMA_MAR_1942, JAPAN), // Rangoon 8 March, Toungoo 30 March
    burma('1942-04', '1942-04', BURMA_APR_1942, JAPAN), // Lashio 29 April, Mandalay 1 May
    burma('1942-05', '1944-12', BURMA, JAPAN),
    burma('1942-05', '1943-10', BRITISH_BURMA_1942, RAJ),
    burma('1943-11', '1944-02', BRITISH_BURMA_NOV_1943, RAJ), // Falam and Haka, November 1943
    burma('1944-03', '1944-03', BRITISH_BURMA_MAR_1944, RAJ), // Maingkwan and Walawbum, March 1944; Tiddim given up
    burma('1944-04', '1944-05', BRITISH_BURMA_APR_1944, RAJ),
    burma('1944-06', '1944-07', BRITISH_BURMA_JUN_1944, RAJ), // Kamaing 16 June, Mogaung 26 June
    burma('1944-08', '1944-09', BRITISH_BURMA_AUG_1944, RAJ), // Myitkyina 3 August, Tamu 4 August
    burma('1944-10', '1944-10', BRITISH_BURMA_OCT_1944, RAJ), // Tiddim, 18 October
    burma('1944-11', '1944-11', BRITISH_BURMA_NOV_1944, RAJ), // Kalemyo, 14 November
    burma('1944-12', '1944-12', BRITISH_BURMA_DEC_1944, RAJ), // Bhamo 15 December, Kalewa 2 December
    burma('1942-12', '1943-04', ARAKAN_DEC_1942, RAJ), // the first Arakan offensive
    burma('1944-01', '1944-11', ARAKAN_JAN_1944, RAJ), // Maungdaw, 9 January 1944
    burma('1944-12', '1944-12', ARAKAN_DEC_1944, RAJ),
    burma('1945-01', '1945-01', BURMA_JAN_1945, JAPAN), // Akyab 3 January, Shwebo 10 January, Monywa 22 January
    burma('1945-02', '1945-02', BURMA_FEB_1945, JAPAN), // Ramree, the Irrawaddy crossings
    burma('1945-03', '1945-03', BURMA_MAR_1945, JAPAN), // Meiktila 3 March, Lashio 7 March, Mandalay 20 March
    burma('1945-04', '1945-04', BURMA_APR_1945, JAPAN), // Toungoo 22 April, Pegu 29 April–2 May
    burma('1945-05', '1945-08', BURMA_MAY_1945, JAPAN), // Rangoon, 3 May 1945
    burma('1945-05', '1945-07', PEGU_YOMAS, JAPAN), // the breakout across the Sittang, July 1945
    burma('1942-06', '1945-08', KENGTUNG, THAI), // Kengtung taken 26 May 1942
    raj('1942-03', '1945-08', ANDAMANS, JAPAN), // 23 March 1942
    raj('1942-06', '1945-08', NICOBARS, JAPAN),

    // ── New Guinea, the Bismarcks and the Solomons ──
    british('1942-01', '1943-11', BISMARCKS, JAPAN), // Rabaul and Kavieng, 23 January 1942
    british('1943-12', '1944-02', BISMARCKS_DEC_1943, JAPAN), // Arawe 15 December, Cape Gloucester 26 December 1943
    british('1944-03', '1944-04', BISMARCKS_MAR_1944, JAPAN), // Talasea, 6 March 1944
    british('1944-05', '1944-10', BISMARCKS_MAY_1944, JAPAN), // Cape Hoskins, 7 May 1944
    british('1944-11', '1945-02', BISMARCKS_NOV_1944, JAPAN), // Jacquinot Bay, 4 November 1944
    british('1945-03', '1945-08', BISMARCKS_MAR_1945, JAPAN), // Rabaul surrendered 6 September 1945
    british('1942-04', '1944-02', MANUS, JAPAN), // the Admiralties, 29 February – March 1944
    british('1942-04', '1945-08', BOUGAINVILLE, JAPAN), // Buka 30 March 1942
    british('1943-11', '1944-12', TOROKINA, AUSTRALIAN), // landing 1 November 1943
    british('1945-01', '1945-04', BOUGAINVILLE_JAN_1945, AUSTRALIAN),
    british('1945-05', '1945-08', BOUGAINVILLE_MAY_1945, AUSTRALIAN), // Slater's Knoll, April 1945
    british('1942-07', '1942-07', GUADALCANAL, JAPAN),
    british('1942-08', '1943-01', WEST_GUADALCANAL, JAPAN), // the Marines landed 7 August 1942; Japan left 7 February 1943
    british('1942-10', '1943-07', NEW_GEORGIA, JAPAN),
    british('1943-08', '1943-09', KOLOMBANGARA, JAPAN), // Munda, 5 August 1943
    british('1942-03', '1942-11', HUON_1942, JAPAN), // Lae and Salamaua, 8 March 1942
    british('1942-12', '1943-08', NEW_GUINEA_DEC_1942, JAPAN), // Madang and Wewak, 18 December 1942
    british('1943-09', '1943-09', NEW_GUINEA_SEP_1943, JAPAN), // Salamaua 11 September, Lae 16 September 1943
    british('1943-10', '1943-12', NEW_GUINEA_OCT_1943, JAPAN), // Finschhafen 2 October, Sattelberg 25 November
    british('1944-01', '1944-01', NEW_GUINEA_JAN_1944, JAPAN), // Saidor 2 January, Sio 15 January 1944
    british('1944-02', '1944-03', NEW_GUINEA_FEB_1944, JAPAN),
    british('1944-04', '1944-05', NEW_GUINEA_APR_1944, JAPAN), // Hollandia and Aitape 22 April, Madang 24 April 1944
    british('1944-06', '1944-10', WEWAK_JUN_1944, JAPAN),
    british('1944-11', '1945-01', WEWAK_NOV_1944, JAPAN), // the Australians took over at Aitape
    british('1945-02', '1945-04', WEWAK_FEB_1945, JAPAN),
    british('1945-05', '1945-08', WEWAK_MAY_1945, JAPAN), // Wewak, 11 May 1945
    british('1942-07', '1942-07', KOKODA, JAPAN), // Buna and Gona 21 July, Kokoda 29 July 1942
    british('1942-08', '1942-09', KOKODA_TRACK, JAPAN), // Ioribaiwa, 16 September
    british('1942-10', '1942-10', KOKODA, JAPAN), // Kokoda retaken 2 November
    british('1942-11', '1942-12', BUNA_GONA, JAPAN), // Gona 9 December 1942, Buna 2 January, Sanananda 22 January 1943

    // ── Singapore island and Timor, where the source's pre-war shapes leave land blank ──
    ['Empire of Japan', '1942-02', '1945-08', { draw: SINGAPORE, ...JAPAN }],
    ['Empire of Japan', '1942-02', '1945-08', { draw: TIMOR, ...JAPAN }],
  ]),

  // ── The surrender, 2 September 1945 ──
  // The source keeps Japanese garrisons into the autumn (Rabaul, New Ireland, Buka, Timor): they
  // surrendered in September, so the islands go back to their pre-war owners.
  ['Empire of Japan', '1945-09', '1945-12', { draw: MELANESIA, eraseFrom: ['Empire of Japan'], sea: true }],
  ['Empire of Japan', '1945-09', '1945-12', { draw: PORTUGUESE_TIMOR, eraseFrom: ['Empire of Japan'], sea: true }],
  ['British Colonial Empire', '1945-09', '1945-12', { draw: MELANESIA, within: ['British Colonial Empire', 1941], under: true, ...BRITISH }],
  ['Estado Novo', '1945-09', '1945-12', { draw: PORTUGUESE_TIMOR, within: ['Estado Novo', 1941], under: true, ...PORTUGUESE }],
]

// An outline cut to a territory's shape (`within`) needn't also be kept to land (see wars-1900s.mjs).
export default FIXES.map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
