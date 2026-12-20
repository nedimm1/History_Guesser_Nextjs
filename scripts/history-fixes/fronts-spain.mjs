// The Spanish Civil War month by month, July 1936 – March 1939, in scripts/history-fixes.mjs format.
//
// Applied last, after every other late fix (civil-wars.mjs drew the war with one fixed front). It
// first clears the war's months (every Republican, Nationalist and Francoist row in them), lays all
// of Spain down as the Nationalists (Francoist Spain's 1940 shape: the mainland, the Balearics, the
// Canaries, the Moroccan protectorate and the African colonies), then for each phase draws the
// Republic's zones inside it. A draw is cut out of what lies under it, so whatever the Republic
// doesn't hold in a month is Nationalist, with no gap or overlap. Each front is drawn as it stood at
// the end of the month (the map shows the end of the month). Outlines run out to sea or across the
// border where Spain's own coast or frontier should be the edge: `within` keeps them to Spain.
//
// Sources: the Wikipedia campaign articles (the coup of July 1936 and the zones it left, the march
// on Madrid, Gipuzkoa, the Siege of Madrid, Jarama, Málaga, the War in the North, Belchite,
// Teruel, the Aragon Offensive, the Levante Offensive and the XYZ line, the Ebro, the Catalonia
// Offensive, the end of the war) and their maps; Thomas, The Spanish Civil War; Beevor, The Battle
// for Spain. Fronts are meant to be right to some 20–40 km.

// ── Outlines ([lon, lat] corners) ──
// Segments are traced with the Republic on their left/east side; each zone is a chain of them.

// The North: Asturias, Cantabria, Biscay and (to September 1936) Gipuzkoa, cut off from the
// Republic's main zone. Its southern edge along the Cantabrian range, west to east…
const NORTH_SOUTH = [
  [-6.6, 42.95], [-6.2, 42.95], [-5.8, 42.97], [-5.4, 43.03], [-5.0, 43.05], [-4.75, 43.05], [-4.5, 42.95], [-4.25, 42.86],
  [-3.95, 42.88], [-3.7, 43.0], [-3.45, 43.07], [-3.2, 43.03], [-2.95, 42.98], [-2.75, 43.02], [-2.55, 43.05], [-2.4, 43.0],
  [-2.2, 42.95], [-2.0, 42.95],
]
// …its western end, coast to mountains: Galicia's border; Luarca (Galician columns, August 1936);
// the Navia–Nalón (September); the corridor to Oviedo, opened 17 October 1936.
const N_WEST_1936_07 = [[-7.04, 43.7], [-7.04, 43.4], [-6.9, 43.2], [-6.85, 43.0]]
const N_WEST_1936_08 = [[-6.55, 43.7], [-6.55, 43.4], [-6.6, 43.15], [-6.65, 42.97]]
const N_WEST_1936_09 = [[-6.25, 43.7], [-6.25, 43.4], [-6.35, 43.15], [-6.4, 42.96]]
const N_WEST_1936_10 = [
  [-6.1, 43.7], [-6.08, 43.45], [-5.95, 43.42], [-5.85, 43.41], [-5.77, 43.37], [-5.8, 43.3], [-5.95, 43.27], [-6.05, 43.15], [-6.15, 42.96],
]
// …and its eastern end, mountains to coast: the Bidasoa (Irun fell 5 September 1936); the Deba
// (Elgeta–Eibar–Ondarroa) to March 1937; Gernika and Durango lost (end of April 1937); the Iron Ring
// round Bilbao (end of May); Biscay lost (Bilbao fell 19 June); Cantabria lost (Santander fell 26
// August); eastern Asturias lost to the Sella (end of September).
const N_EAST_1936_07 = [[-1.8, 43.1], [-1.75, 43.3], [-1.75, 44.2]]
const N_EAST_1936_09 = [[-2.48, 43.12], [-2.44, 43.25], [-2.42, 43.33], [-2.42, 44.2]]
const N_EAST_1937_04 = [[-2.7, 43.08], [-2.65, 43.17], [-2.68, 43.3], [-2.72, 43.42], [-2.72, 44.2]]
const N_EAST_1937_05 = [[-2.82, 43.1], [-2.78, 43.2], [-2.8, 43.32], [-2.85, 43.45], [-2.85, 44.2]]
const N_EAST_1937_06 = [[-3.25, 43.1], [-3.25, 43.2], [-3.22, 43.4], [-3.22, 44.2]]
const N_EAST_1937_08 = [[-4.8, 43.05], [-4.65, 43.2], [-4.55, 43.38], [-4.55, 44.2]]
const N_EAST_1937_09 = [[-5.05, 43.1], [-5.05, 43.25], [-5.0, 43.45], [-5.0, 44.2]]
const north = (west, east) => {
  const [w, e] = [west.at(-1)[0], east[0][0]]
  return [...west, ...NORTH_SOUTH.filter(([x]) => x > w && x < e), ...east, [west[0][0], 44.2]]
}

// The main zone's fronts, north to south. Aragon, from the French border to the Alfambra north of
// Teruel: at the end of July 1936 the Catalan columns stood in the Monegros (Sariñena, Bujaraloz,
// Caspe); from August, before Huesca, Zuera and Zaragoza and Belchite; from September 1937 (the
// Belchite offensive, 24 August – 6 September) Quinto and Belchite are Republican.
const ARAGON_1936_07 = [[-0.15, 43.3], [-0.15, 42.8], [-0.1, 42.45], [-0.05, 42.2], [-0.1, 41.95], [-0.15, 41.7], [-0.15, 41.45], [-0.25, 41.25], [-0.55, 41.1], [-0.9, 40.85]]
const ARAGON_1936_08 = [
  [-0.15, 43.3], [-0.15, 42.8], [-0.25, 42.5], [-0.3, 42.25], [-0.36, 42.14], [-0.45, 42.05], [-0.58, 41.97], [-0.62, 41.82],
  [-0.62, 41.68], [-0.55, 41.55], [-0.5, 41.47], [-0.45, 41.4], [-0.6, 41.3], [-0.65, 41.2], [-0.75, 41.05], [-0.9, 40.85],
]
const ARAGON_1937_09 = [
  [-0.15, 43.3], [-0.15, 42.8], [-0.25, 42.5], [-0.3, 42.25], [-0.36, 42.14], [-0.45, 42.05], [-0.58, 41.97], [-0.62, 41.82],
  [-0.62, 41.68], [-0.6, 41.52], [-0.68, 41.42], [-0.82, 41.3], [-0.82, 41.15], [-0.85, 40.95], [-0.9, 40.85],
]
// Teruel, to the Montes Universales: the Nationalist salient round the city; the Republic's
// conquest (cut off 21 December 1937, the garrison surrendered 8 January 1938); the Nationalist
// counter-offensive on the Alfambra (5–7 February) and Teruel retaken (22 February 1938).
const TERUEL_NAT = [[-0.95, 40.6], [-0.97, 40.42], [-1.0, 40.3], [-1.1, 40.25], [-1.3, 40.2], [-1.5, 40.25]]
const TERUEL_REP = [[-0.98, 40.6], [-1.05, 40.5], [-1.15, 40.47], [-1.3, 40.42], [-1.33, 40.3], [-1.35, 40.22], [-1.5, 40.25]]
const TERUEL_1938_02 = [[-0.85, 40.7], [-0.88, 40.5], [-0.95, 40.38], [-1.03, 40.3], [-1.1, 40.24], [-1.3, 40.2], [-1.5, 40.25]]
// The Aragon offensive to the end of March 1938: Huesca relieved, Barbastro and Fraga taken (27
// March), the Cinca and the Segre reached before Lleida, Caspe (17 March), Alcañiz and the Matarraña
// before Gandesa; to the south the Maestrazgo, with Morella still Republican (it fell 4 April).
const ARAGON_1938_03 = [
  [0.0, 43.3], [0.0, 42.75], [0.05, 42.45], [0.25, 42.15], [0.3, 41.9], [0.5, 41.68], [0.45, 41.48], [0.35, 41.32], [0.32, 41.12],
  [0.15, 40.97], [0.0, 40.78], [-0.25, 40.62], [-0.5, 40.5], [-0.75, 40.45], [-0.95, 40.35], [-1.05, 40.28], [-1.12, 40.23],
  [-1.3, 40.2], [-1.5, 40.25],
]
// Molina de Aragón, Sigüenza and Guadalajara to the Somosierra pass. Sigüenza fell 15 October 1936;
// the Italians' push at Guadalajara (March 1937) ended about where it began.
const GUADALAJARA_1936 = [[-1.75, 40.42], [-1.95, 40.68], [-2.1, 40.85], [-2.3, 40.98], [-2.5, 41.15], [-2.75, 41.2], [-3.0, 41.17], [-3.3, 41.12]]
const GUADALAJARA_1936_10 = [[-1.75, 40.42], [-1.95, 40.68], [-2.1, 40.85], [-2.3, 40.92], [-2.55, 40.95], [-2.75, 40.97], [-2.95, 41.0], [-3.2, 41.06], [-3.4, 41.1]]
// The Sierra de Guadarrama, from the Somosierra pass (Nationalist) past Navacerrada (Republican)
// and the Alto del León (Nationalist), fixed from the end of July 1936.
const GUADARRAMA = [[-3.55, 41.12], [-3.7, 41.0], [-3.85, 40.88], [-4.0, 40.8], [-4.1, 40.72], [-4.2, 40.62]]
// West of Madrid to Extremadura. July 1936: Gredos and the Tiétar, Talavera and Navalmoral
// Republican; the Nationalists hold Cáceres and Trujillo. August: Mérida (11 August) and Badajoz
// (14 August), the Army of Africa at Navalmoral by the end of the month. September: Talavera (3
// September), Maqueda and Toledo (27 September). October: the approach to Madrid (Illescas,
// Navalcarnero, Seseña). November: the front at the city's edge, Casa de Campo and University City;
// Getafe and the road to Aranjuez Nationalist. February 1937: across the Jarama (Pingarrón).
const WEST_1936_07 = [[-4.4, 40.48], [-4.75, 40.33], [-5.2, 40.25], [-5.6, 40.15], [-5.85, 39.9], [-5.95, 39.55], [-6.15, 39.3], [-6.45, 39.25], [-6.7, 39.3], [-7.5, 39.3]]
const WEST_1936_08 = [[-4.4, 40.48], [-4.75, 40.33], [-5.2, 40.22], [-5.4, 39.98], [-5.3, 39.75], [-5.45, 39.5], [-5.6, 39.25], [-5.8, 39.08], [-5.95, 38.95], [-6.15, 38.75], [-6.35, 38.5], [-6.1, 38.3], [-5.75, 38.15], [-5.4, 38.0], [-5.1, 37.95]]
const WEST_1936_09 = [[-4.35, 40.5], [-4.45, 40.3], [-4.35, 40.1], [-4.15, 39.95], [-4.02, 39.83], [-4.3, 39.72], [-4.7, 39.68], [-5.0, 39.6]]
const WEST_1936_10 = [[-4.3, 40.5], [-4.15, 40.38], [-3.98, 40.32], [-3.85, 40.25], [-3.72, 40.18], [-3.62, 40.08], [-3.72, 39.98]]
const MADRID_1936_11 = [
  [-4.25, 40.5], [-4.05, 40.45], [-3.9, 40.44], [-3.8, 40.45], [-3.745, 40.445], [-3.73, 40.41], [-3.725, 40.38], [-3.73, 40.35],
  [-3.68, 40.3], [-3.62, 40.22], [-3.62, 40.12], [-3.65, 40.05], [-3.72, 39.98],
]
const MADRID_1937_02 = [
  [-4.25, 40.5], [-4.05, 40.45], [-3.9, 40.44], [-3.8, 40.45], [-3.745, 40.445], [-3.73, 40.41], [-3.725, 40.38], [-3.73, 40.35],
  [-3.62, 40.31], [-3.53, 40.26], [-3.5, 40.2], [-3.56, 40.12], [-3.65, 40.05], [-3.72, 39.98],
]
// South of the Tagus from Aranjuez past Toledo, and the Montes de Toledo to Guadalupe.
const TOLEDO = [[-3.95, 39.85], [-4.02, 39.8], [-4.3, 39.72], [-4.7, 39.68], [-5.0, 39.6]]
// La Serena, the Republic's salient in eastern Badajoz (Don Benito, Castuera), to July 1938; in
// September 1936 Peñarroya and the Guadiato are still Republican (taken in October). From August
// 1938 the line runs from the Siberia extremeña past Almadén; January 1939 adds the Republic's
// short-lived gains of the Peñarroya offensive (5 January – early February 1939).
const SERENA_1936_09 = [[-5.25, 39.5], [-5.45, 39.35], [-5.6, 39.2], [-5.8, 39.08], [-5.95, 38.95], [-5.85, 38.8], [-5.85, 38.65], [-5.75, 38.25], [-5.4, 38.05], [-5.1, 37.98]]
const SERENA = [[-5.25, 39.5], [-5.45, 39.35], [-5.6, 39.2], [-5.8, 39.08], [-5.95, 38.95], [-5.85, 38.8], [-5.85, 38.65], [-5.7, 38.5], [-5.45, 38.38], [-5.25, 38.42], [-5.05, 38.25], [-4.9, 38.1]]
const SERENA_1938_07 = [[-5.2, 39.45], [-5.15, 39.25], [-5.05, 39.05], [-5.0, 38.85], [-5.05, 38.6], [-5.2, 38.45], [-5.05, 38.25], [-4.9, 38.1]]
const SERENA_1939_01 = [[-5.2, 39.45], [-5.15, 39.25], [-5.05, 39.05], [-5.0, 38.85], [-5.05, 38.6], [-5.35, 38.6], [-5.6, 38.45], [-5.45, 38.32], [-5.2, 38.35], [-5.05, 38.25], [-4.9, 38.1]]
// Córdoba and Jaén to the Granada front. August 1936: Córdoba joined to Seville and, through
// Antequera (12 August) and Loja (18 August), to Granada. September: Alcalá la Real. December 1936
// (the "olive campaign"): Lopera and Porcuna; Andújar, Montoro, Bujalance and Castro del Río stay
// Republican.
const CORDOBA_1936_08 = [[-4.95, 38.02], [-4.75, 38.02], [-4.6, 37.85], [-4.55, 37.7], [-4.42, 37.65], [-4.32, 37.7], [-4.2, 37.66], [-4.1, 37.6], [-4.0, 37.48], [-3.85, 37.4], [-3.55, 37.38], [-3.45, 37.2]]
const CORDOBA_1936_09 = [[-4.75, 38.02], [-4.6, 37.85], [-4.55, 37.7], [-4.42, 37.65], [-4.32, 37.7], [-4.2, 37.66], [-4.1, 37.6], [-3.92, 37.52], [-3.75, 37.45], [-3.55, 37.4], [-3.45, 37.2]]
const CORDOBA_1936_12 = [
  [-4.75, 38.02], [-4.6, 37.85], [-4.55, 37.7], [-4.42, 37.65], [-4.35, 37.8], [-4.3, 37.98], [-4.15, 37.99], [-4.08, 37.85], [-4.0, 37.68],
  [-4.05, 37.6], [-3.92, 37.52], [-3.75, 37.45], [-3.55, 37.4], [-3.45, 37.2],
]
// South of Granada to the coast. August 1936: Málaga province Republican, Ronda and the coast to
// Estepona included. From September: Ronda (16 September) and the coast to Marbella lost. From
// February 1937: Málaga (8 February) and the coast to Motril lost.
const COAST_1936_08 = [[-3.5, 37.05], [-3.75, 36.98], [-4.05, 36.98], [-4.35, 37.02], [-4.65, 36.98], [-4.95, 36.92], [-5.2, 36.85], [-5.4, 36.65], [-5.3, 36.3], [-5.25, 36.1]]
const COAST_1936_09 = [[-3.5, 37.05], [-3.75, 36.98], [-4.05, 36.95], [-4.35, 36.98], [-4.65, 36.95], [-4.8, 36.8], [-4.95, 36.62], [-4.93, 36.47], [-4.9, 36.1]]
const COAST_1937_02 = [[-3.3, 37.05], [-3.38, 36.72], [-3.38, 36.1]]
// July 1936 in the south-west: Portugal's border, then round the Nationalist pocket (Huelva,
// Seville, Cádiz to the Gibraltar strait, Córdoba, Osuna and Estepa).
const SOUTH_WEST_1936_07 = [
  [-7.7, 38.0], [-7.7, 37.15], [-7.45, 36.9], [-7.0, 37.15], [-6.95, 37.35], [-6.5, 37.55], [-6.1, 37.65], [-5.6, 37.65], [-5.3, 37.62],
  [-5.1, 37.78], [-4.95, 37.98], [-4.75, 38.02], [-4.65, 37.88], [-4.78, 37.72], [-5.0, 37.5], [-4.95, 37.2], [-5.2, 36.95],
  [-5.35, 36.7], [-5.3, 36.3], [-5.25, 36.1],
]
// Back by sea, east of Almería and Cartagena and west of Ibiza and Mallorca, to the French border.
const SEA_EAST = [[-2.0, 36.3], [0.6, 37.8], [0.6, 39.5], [1.0, 40.4], [2.0, 40.9], [2.6, 41.3], [3.6, 41.8], [3.6, 43.3]]

// The centre-south zone once the Nationalists reached the sea (15 April 1938): its northern front,
// coast to Teruel. April–May 1938: Vinaròs to the Maestrazgo. June: Castellón lost (13 June).
// July: the Levante offensive halted on the XYZ line (Almenara – Sierra de Espadán – Viver), 18–24
// July 1938.
const CENTRE_1938_04 = [[0.6, 40.3], [0.3, 40.3], [0.1, 40.38], [-0.1, 40.45], [-0.35, 40.4], [-0.6, 40.33], [-0.85, 40.3], [-1.0, 40.28], [-1.12, 40.23], [-1.3, 40.2], [-1.5, 40.25]]
const CENTRE_1938_06 = [[0.2, 39.88], [-0.12, 39.9], [-0.3, 39.98], [-0.45, 40.08], [-0.65, 40.12], [-0.85, 40.18], [-1.0, 40.22], [-1.12, 40.23], [-1.3, 40.2], [-1.5, 40.25]]
const CENTRE_1938_07 = [[0.2, 39.76], [-0.22, 39.76], [-0.35, 39.83], [-0.5, 39.88], [-0.62, 39.9], [-0.8, 39.88], [-0.95, 39.92], [-1.1, 39.98], [-1.25, 40.08], [-1.4, 40.18], [-1.5, 40.25]]
const CENTRE_SEA = [[-2.0, 36.3], [0.6, 37.8], [0.6, 39.5]]
// Catalonia, April 1938 – January 1939: behind the Noguera Pallaresa below Tremp, the Segre past
// Balaguer and Lleida, and the Ebro to the sea (Tortosa's north bank Republican).
const CATALONIA_TOP = [[3.6, 43.3], [1.0, 43.3], [0.98, 42.75], [1.05, 42.55], [0.98, 42.35], [0.93, 42.15], [0.95, 41.95], [0.85, 41.82], [0.7, 41.68]]
const CATALONIA_SEA = [[0.75, 40.65], [0.95, 40.5], [2.0, 40.9], [2.6, 41.3], [3.6, 41.8]]
const SEGRE_EBRO = [[0.6, 41.55], [0.45, 41.42], [0.33, 41.36], [0.45, 41.25], [0.58, 41.2], [0.62, 41.05], [0.53, 40.9], [0.55, 40.78]]
// The Ebro: the Republic's bridgehead from Fayón past Vilalba dels Arcs and the edge of Gandesa to
// Benifallet (crossed 25 July 1938; given up by 16 November).
const EBRO_BRIDGEHEAD = [[0.6, 41.55], [0.45, 41.42], [0.33, 41.36], [0.33, 41.22], [0.4, 41.09], [0.47, 41.04], [0.5, 40.98], [0.5, 40.92], [0.53, 40.86], [0.55, 40.78]]
// The Catalonia offensive's first week (from 23 December 1938): across the lower Segre at Seròs.
const SEGRE_1938_12 = [[0.62, 41.5], [0.58, 41.4], [0.5, 41.3], [0.52, 41.22], [0.58, 41.2], [0.62, 41.05], [0.53, 40.9], [0.55, 40.78]]
// What was left at the end of January 1939 (Tarragona fell 15 January, Barcelona 26 January): the
// north-east, from Berga and Vic to Girona and the border.
const CATALONIA_1939_01 = [[3.6, 43.3], [1.0, 43.3], [1.0, 42.75], [1.15, 42.5], [1.35, 42.2], [1.6, 42.0], [1.85, 41.85], [2.05, 41.78], [2.25, 41.68], [2.45, 41.62], [2.6, 41.6], [2.7, 41.5], [3.6, 41.6]]

// Islands and pockets. Menorca stayed Republican until 9 February 1939; Ibiza and Formentera were
// retaken by the Republic in August 1936 (Bayo's expedition) and abandoned in September.
const MENORCA = [[3.75, 39.75], [4.4, 39.75], [4.4, 40.15], [3.75, 40.15]]
const IBIZA = [[1.1, 38.55], [1.75, 38.55], [1.75, 39.15], [1.1, 39.15]]
// Spanish Guinea held for the Republic until Fernando Po's garrison rose (19 September 1936); Río
// Muni until mid-October.
const GUINEA = [[5.4, -1.7], [11.6, -1.7], [11.6, 4.0], [5.4, 4.0]]
const RIO_MUNI = [[9.2, 0.8], [11.6, 0.8], [11.6, 2.4], [9.2, 2.4]]
// Nationalist pockets inside the Republic's zones in July 1936: Granada (joined up 18 August) and
// Oviedo (relieved 17 October 1936).
const GRANADA = [[-3.85, 37.38], [-3.5, 37.38], [-3.45, 37.08], [-3.8, 37.02]]
const OVIEDO = [[-5.97, 43.3], [-5.78, 43.3], [-5.76, 43.41], [-5.95, 43.42]]

// The main zone, phase by phase.
const MAIN_1936_07 = [...ARAGON_1936_07, ...TERUEL_NAT, ...GUADALAJARA_1936, ...GUADARRAMA, ...WEST_1936_07, ...SOUTH_WEST_1936_07, ...SEA_EAST]
const MAIN_1936_08 = [...ARAGON_1936_08, ...TERUEL_NAT, ...GUADALAJARA_1936, ...GUADARRAMA, ...WEST_1936_08, ...CORDOBA_1936_08, ...COAST_1936_08, ...SEA_EAST]
const MAIN_1936_09 = [...ARAGON_1936_08, ...TERUEL_NAT, ...GUADALAJARA_1936, ...GUADARRAMA, ...WEST_1936_09, ...SERENA_1936_09, ...CORDOBA_1936_09, ...COAST_1936_09, ...SEA_EAST]
const MAIN_1936_10 = [...ARAGON_1936_08, ...TERUEL_NAT, ...GUADALAJARA_1936_10, ...GUADARRAMA, ...WEST_1936_10, ...TOLEDO, ...SERENA, ...CORDOBA_1936_09, ...COAST_1936_09, ...SEA_EAST]
const MAIN_1936_11 = [...ARAGON_1936_08, ...TERUEL_NAT, ...GUADALAJARA_1936_10, ...GUADARRAMA, ...MADRID_1936_11, ...TOLEDO, ...SERENA, ...CORDOBA_1936_09, ...COAST_1936_09, ...SEA_EAST]
const MAIN_1936_12 = [...ARAGON_1936_08, ...TERUEL_NAT, ...GUADALAJARA_1936_10, ...GUADARRAMA, ...MADRID_1936_11, ...TOLEDO, ...SERENA, ...CORDOBA_1936_12, ...COAST_1936_09, ...SEA_EAST]
const SOUTH_1937 = [...MADRID_1937_02, ...TOLEDO, ...SERENA, ...CORDOBA_1936_12, ...COAST_1937_02]
const FROM_GUADALAJARA_1937 = [...GUADALAJARA_1936_10, ...GUADARRAMA, ...SOUTH_1937]
const MAIN_1937_02 = [...ARAGON_1936_08, ...TERUEL_NAT, ...FROM_GUADALAJARA_1937, ...SEA_EAST]
const MAIN_1937_09 = [...ARAGON_1937_09, ...TERUEL_NAT, ...FROM_GUADALAJARA_1937, ...SEA_EAST]
const MAIN_1937_12 = [...ARAGON_1937_09, ...TERUEL_REP, ...FROM_GUADALAJARA_1937, ...SEA_EAST]
const MAIN_1938_02 = [...ARAGON_1937_09.slice(0, -1), ...TERUEL_1938_02, ...FROM_GUADALAJARA_1937, ...SEA_EAST]
const MAIN_1938_03 = [...ARAGON_1938_03, ...FROM_GUADALAJARA_1937, ...SEA_EAST]
const CENTRE_1938_04_ZONE = [...CENTRE_1938_04, ...FROM_GUADALAJARA_1937, ...CENTRE_SEA]
const CENTRE_1938_06_ZONE = [...CENTRE_1938_06, ...FROM_GUADALAJARA_1937, ...CENTRE_SEA]
const SOUTH_1938_07 = [...MADRID_1937_02, ...TOLEDO, ...SERENA_1938_07, ...CORDOBA_1936_12, ...COAST_1937_02]
const SOUTH_1939_01 = [...MADRID_1937_02, ...TOLEDO, ...SERENA_1939_01, ...CORDOBA_1936_12, ...COAST_1937_02]
const CENTRE_1938_07_ZONE = [...CENTRE_1938_07, ...GUADALAJARA_1936_10, ...GUADARRAMA, ...SOUTH_1938_07, ...CENTRE_SEA]
const CENTRE_1939_01_ZONE = [...CENTRE_1938_07, ...GUADALAJARA_1936_10, ...GUADARRAMA, ...SOUTH_1939_01, ...CENTRE_SEA]
const CATALONIA_1938_04 = [...CATALONIA_TOP, ...SEGRE_EBRO, ...CATALONIA_SEA]
const CATALONIA_1938_07 = [...CATALONIA_TOP, ...EBRO_BRIDGEHEAD, ...CATALONIA_SEA]
const CATALONIA_1938_12 = [...CATALONIA_TOP, ...SEGRE_1938_12, ...CATALONIA_SEA]

const SPAIN = ['Francoist Spain', 1940]
const REP = { within: SPAIN, as: 'Second Spanish Republic', wikidata: 'Q178038', member: '' }
const NAT = { within: SPAIN, as: 'Spanish Nationalists', wikidata: 'Q13474305', member: '' }
const rep = (from, to, draw) => ['Second Spanish Republic', from, to, { draw, ...REP }]
const nat = (from, to, draw) => ['Spanish Nationalists', from, to, { draw, ...NAT }]

const FIXES = [
  // ── Reset: whatever earlier fixes drew for the war's months goes; all of Spain and its colonies
  // become the Nationalists', and the Republic is drawn back in phase by phase. ──
  ['Second Spanish Republic', '1936-07', '1939-03', { drop: true }],
  ['Spanish Nationalists', '1936-07', '1939-03', { drop: true }],
  ['Francoist Spain', '1936-07', '1939-03', { drop: true }],
  ['Francoist Spain', '1936-07', '1939-02', { restore: 1940, as: 'Spanish Nationalists', wikidata: 'Q13474305', member: '' }],
  // The war is over by the end of March 1939 (Madrid 28 March, Valencia 30 March, Alicante and
  // Cartagena 31 March; Franco's last communiqué 1 April): all Spain is Francoist.
  ['Francoist Spain', '1939-03', '1939-03', { restore: 1940 }],

  // ── July 1936: the rising (17–20 July) splits Spain. Nationalist: Galicia, León, Old Castile,
  // Navarre, Álava, western Aragon (Huesca, Zaragoza, Teruel), Cáceres, the Seville–Cádiz–Córdoba
  // pocket, Granada and Oviedo, Morocco, the Canaries, Mallorca and Ibiza. ──
  rep('1936-07', '1936-07', MAIN_1936_07),
  rep('1936-07', '1936-07', north(N_WEST_1936_07, N_EAST_1936_07)),
  nat('1936-07', '1936-07', GRANADA),
  // ── August 1936: the Army of Africa takes Mérida (11 August) and Badajoz (14 August), joining
  // the two Nationalist zones, and reaches Navalmoral; Huelva and Antequera taken, Granada relieved
  // through Loja (18 August); the Catalan columns stop before Huesca and Zaragoza; Ibiza retaken
  // by the Republic. ──
  rep('1936-08', '1936-08', MAIN_1936_08),
  rep('1936-08', '1936-08', north(N_WEST_1936_08, N_EAST_1936_07)),
  rep('1936-08', '1936-08', IBIZA),
  // ── September 1936: Irun (5 September) and San Sebastián (13 September), the Basque front on
  // the Deba; Talavera (3 September) and Toledo (27 September); Ronda (16 September). ──
  rep('1936-09', '1936-09', MAIN_1936_09),
  rep('1936-09', '1936-09', north(N_WEST_1936_09, N_EAST_1936_09)),
  nat('1936-07', '1936-09', OVIEDO), // the Oviedo pocket, after the North is drawn
  // ── October 1936: Oviedo relieved (17 October); Sigüenza (15 October); the columns reach the
  // outskirts of Madrid (Navalcarnero 21 October, Seseña). ──
  rep('1936-10', '1936-10', MAIN_1936_10),
  // ── November 1936: the battle for Madrid (from 8 November): the front at Casa de Campo and
  // University City, where it stays until the end. ──
  rep('1936-11', '1936-11', MAIN_1936_11),
  // ── December 1936 – January 1937: Lopera and Porcuna (the Córdoba "olive campaign"). ──
  rep('1936-12', '1937-01', MAIN_1936_12),
  rep('1936-10', '1937-03', north(N_WEST_1936_10, N_EAST_1936_09)),
  // ── February 1937: Málaga (8 February) and the coast to Motril; Jarama (6–27 February). The
  // main zone then holds, at map scale, through Guadalajara (March) and Brunete (July). ──
  rep('1937-02', '1937-08', MAIN_1937_02),
  // ── April – October 1937: the War in the North. Durango and Gernika (end of April); the Iron
  // Ring (May); Bilbao (19 June); Santander (26 August); eastern Asturias (September); Gijón (21
  // October), the end of the northern zone. ──
  rep('1937-04', '1937-04', north(N_WEST_1936_10, N_EAST_1937_04)),
  rep('1937-05', '1937-05', north(N_WEST_1936_10, N_EAST_1937_05)),
  rep('1937-06', '1937-07', north(N_WEST_1936_10, N_EAST_1937_06)),
  rep('1937-08', '1937-08', north(N_WEST_1936_10, N_EAST_1937_08)),
  rep('1937-09', '1937-09', north(N_WEST_1936_10, N_EAST_1937_09)),
  // ── September – November 1937: Belchite and Quinto taken by the Republic (6 September). ──
  rep('1937-09', '1937-11', MAIN_1937_09),
  // ── December 1937 – January 1938: Teruel, cut off 21 December, taken 8 January. ──
  rep('1937-12', '1938-01', MAIN_1937_12),
  // ── February 1938: the Alfambra (5–7 February), Teruel retaken (22 February). ──
  rep('1938-02', '1938-02', MAIN_1938_02),
  // ── March 1938: the Aragon offensive (from 7 March): Belchite, Alcañiz, Caspe, Barbastro, Fraga. ──
  rep('1938-03', '1938-03', MAIN_1938_03),
  // ── April – May 1938: Lleida (3 April), Gandesa, Tremp; the sea at Vinaròs (15 April) splits the
  // Republic in two. The 43rd Division holds out in the Bielsa pocket until 16 June. ──
  rep('1938-04', '1938-05', CENTRE_1938_04_ZONE),
  rep('1938-04', '1938-05', [[0.0, 42.75], [0.42, 42.75], [0.42, 42.5], [0.0, 42.5]]),
  // ── June 1938: Castellón (13 June). ──
  rep('1938-06', '1938-06', CENTRE_1938_06_ZONE),
  rep('1938-04', '1938-06', CATALONIA_1938_04),
  // ── July 1938: the Levante offensive stopped on the XYZ line (18–24 July); La Serena lost (the
  // Mérida pocket, 20–24 July); the Republic crosses the Ebro (25 July). ──
  rep('1938-07', '1938-12', CENTRE_1938_07_ZONE),
  rep('1938-07', '1938-10', CATALONIA_1938_07),
  // ── November 1938: the Ebro given up (16 November). ──
  rep('1938-11', '1938-11', CATALONIA_1938_04),
  // ── December 1938: the Catalonia offensive (23 December), across the Segre at Seròs. ──
  rep('1938-12', '1938-12', CATALONIA_1938_12),
  // ── January 1939: Tarragona (15 January), Barcelona (26 January); the Republic's Peñarroya
  // offensive in the south. ──
  rep('1939-01', '1939-01', CATALONIA_1939_01),
  rep('1939-01', '1939-01', CENTRE_1939_01_ZONE),
  // ── February 1939: Girona (4 February), the French border (10 February), Menorca (9 February).
  // Only the centre-south zone is left, until the end of March. ──
  rep('1939-02', '1939-02', CENTRE_1938_07_ZONE),
  rep('1936-07', '1939-01', MENORCA),
  rep('1936-07', '1936-08', GUINEA),
  rep('1936-09', '1936-09', RIO_MUNI),
]

export default FIXES.map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
