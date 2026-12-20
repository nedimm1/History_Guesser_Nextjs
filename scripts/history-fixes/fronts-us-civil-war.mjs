// The American Civil War, December 1860 – May 1865, month by month, in scripts/history-fixes.mjs
// format: [name, from, to, action].
//
// The source draws the Confederacy once a year, as the year ended (and not at all before 1861).
// Here the United States' 1860 shape is restored over the whole war, which erases those yearly
// rows; then the seceded states and the Confederacy are drawn over it phase by phase, and the
// land the Union took back is cut out of them again, front by front. Each phase is one fixed shape,
// as the phase ended: the map at the end of a month.
//
// Before the Confederacy was formed (4 February 1861) each seceded state stood alone. "Control"
// means where the armies and garrisons were, so a raid deep enough and long enough to hold ground
// at a month's end counts (southern Kentucky in 1861, Bragg's Kentucky in September 1862, Lee in
// Pennsylvania in June 1863, Hood in Middle Tennessee in November 1864, Sherman's path through
// Georgia and the Carolinas). Indian Territory follows the source (Union).
//
// Sources: Wikipedia (American Civil War and its campaign articles: Western Virginia, Peninsula,
// Jackson's Valley, Northern Virginia, Maryland, Gettysburg, Overland, Richmond–Petersburg,
// Shenandoah 1864, Fort Henry and Fort Donelson, Shiloh, Corinth, Confederate Heartland Offensive,
// Stones River, Tullahoma, Vicksburg, Port Hudson, Chickamauga, Chattanooga, Knoxville, Little
// Rock, Red River, Atlanta, Franklin–Nashville, Savannah, Carolinas, Burnside's North Carolina
// Expedition, New Orleans, Confederate Arizona, New Mexico, Rio Grande expedition); the West Point
// Atlas of American Wars, vol. 1 (Esposito); the Library of Congress Civil War maps.

const US = 'United States of America'
const CSA = 'Confederate States of America'
const IN_1860 = [US, 1860] // every shape is cut to the United States of 1860
const usa = { as: US, wikidata: 'Q30', member: '' }
const csa = { as: CSA, wikidata: 'Q81931', member: '' }

// ── Shared border lines ([lon, lat]) ──

// Virginia's Eastern Shore line and the Potomac from its mouth to Harpers Ferry.
const POTOMAC = [
  [-74.5, 38.03], [-75.24, 38.03], [-75.62, 37.99], [-75.67, 37.95], [-76.04, 37.95], [-76.24, 37.93], [-76.6, 38.15],
  [-76.95, 38.27], [-77.05, 38.38], [-77.23, 38.36], [-77.3, 38.52], [-77.25, 38.62], [-77.15, 38.75],
  [-77.1, 38.85], [-77.12, 38.93], [-77.25, 39.0], [-77.46, 39.08], [-77.52, 39.15], [-77.46, 39.23], [-77.56, 39.3], [-77.72, 39.32],
]
// West Virginia's border with Maryland, Pennsylvania, Ohio and Kentucky, from Harpers Ferry round
// to the Tug Fork (the Virginia of 1861 included it).
const WV_OUTER = [
  [-77.89, 39.56], [-77.83, 39.6], [-78.01, 39.6], [-78.18, 39.7], [-78.44, 39.62], [-78.47, 39.52], [-78.65, 39.53],
  [-78.78, 39.62], [-78.96, 39.44], [-79.1, 39.47], [-79.49, 39.21], [-79.48, 39.72], [-80.52, 39.72], [-80.52, 40.64],
  [-80.67, 40.57], [-80.6, 40.32], [-80.87, 39.76], [-80.88, 39.62], [-81.21, 39.39], [-81.47, 39.4], [-81.57, 39.27],
  [-81.74, 39.1], [-81.78, 38.92], [-82.03, 39.03], [-82.22, 38.8], [-82.17, 38.62], [-82.32, 38.45], [-82.6, 38.42],
  [-82.57, 38.26], [-82.64, 38.14], [-82.46, 37.98], [-82.29, 37.67], [-81.97, 37.54],
]
// Virginia–Kentucky to the Cumberland Gap.
const VA_KY = [[-82.72, 37.12], [-82.88, 36.89], [-83.07, 36.85], [-83.14, 36.74], [-83.68, 36.6]]
// Tennessee–Kentucky, then the Mississippi down to the Missouri Bootheel, then Arkansas–Missouri west.
const TN_KY_AR_MO = [
  [-88.07, 36.68], [-88.05, 36.5], [-89.54, 36.5], [-89.51, 36.37], [-89.61, 36.31], [-89.53, 36.25], [-89.69, 36.25],
  [-89.6, 36.12], [-89.73, 36.0], [-90.38, 36.0], [-90.08, 36.27], [-90.06, 36.39], [-90.15, 36.5], [-94.62, 36.5],
]
// Arkansas–Indian Territory, the Red River (Texas–Indian Territory), the Panhandle, Texas–New Mexico
// to El Paso, then round by Mexico and the Gulf (cut away by the 1860 shape) to the Florida Straits,
// leaving out Key West and the Keys (Union throughout).
const AR_TX_WEST = [
  [-94.43, 35.39], [-94.49, 33.64], [-94.87, 33.75], [-95.23, 33.96], [-95.6, 33.93], [-96.15, 33.84], [-96.36, 33.69],
  [-96.63, 33.85], [-97.09, 33.85], [-97.21, 33.92], [-97.66, 33.99], [-97.95, 33.99], [-98.11, 34.15], [-98.49, 34.06],
  [-98.65, 34.16], [-99.19, 34.22], [-99.4, 34.38], [-99.71, 34.39], [-100.0, 34.56], [-100.0, 36.5], [-103.0, 36.5],
  [-103.07, 32.0], [-106.62, 32.0], [-106.64, 31.87], [-106.53, 31.78],
]
const GULF_TO_KEYS = [[-106, 29], [-100, 23], [-90, 20], [-84, 24.0], [-83.2, 25.0], [-82.5, 24.95], [-81.2, 25.05], [-80.7, 25.1], [-80.45, 25.22], [-80.2, 25.45], [-79.5, 27]]
// The Upper South's southern line: Virginia–North Carolina/Tennessee, Cumberland Gap to the sea.
const VA_SOUTH = [[-81.68, 36.59], [-75.87, 36.55], [-74.5, 36.55]]
// The Deep South's northern line: North Carolina–South Carolina from the sea, then Georgia, Alabama
// and Mississippi along Tennessee's southern line to the Mississippi.
const NC_SC = [[-78.54, 33.85], [-79.67, 34.8], [-80.8, 34.82], [-80.93, 35.11], [-81.04, 35.15], [-82.39, 35.22], [-83.11, 35.0]]
const TN_SOUTH = [[-84.32, 34.99], [-85.61, 34.98], [-88.2, 35.0], [-90.31, 35.0]]
// The Mississippi between Mississippi and Arkansas, Memphis to the Louisiana line.
const MS_AR = [
  [-90.31, 35.0], [-90.45, 34.74], [-90.57, 34.43], [-90.94, 34.22], [-91.08, 33.98], [-90.99, 33.79], [-91.15, 33.73],
  [-91.23, 33.44], [-91.14, 33.3], [-91.2, 33.11], [-91.17, 33.0],
]
// Mississippi–Louisiana: the river down to 31°N, then 31°N and the Pearl River to the sea.
const MS_LA = [
  [-91.17, 33.0], [-91.09, 32.98], [-91.16, 32.81], [-91.03, 32.65], [-91.11, 32.48], [-90.88, 32.36], [-91.16, 32.06],
  [-91.09, 31.99], [-91.36, 31.77], [-91.4, 31.62], [-91.52, 31.52], [-91.58, 31.4], [-91.64, 31.27], [-91.64, 31.0],
  [-89.75, 31.0], [-89.85, 30.66], [-89.53, 30.18],
]
// Louisiana's northern and western lines: Arkansas, then Texas (the Sabine) to the Gulf.
const LA_NW = [[-94.04, 33.02], [-94.04, 31.99], [-93.82, 31.77], [-93.6, 31.17], [-93.52, 31.02], [-93.74, 30.54], [-93.7, 30.07], [-93.93, 29.8], [-93.84, 29.69]]
// South Carolina–Georgia (Savannah River) from the mountains to the sea; Georgia–Alabama and
// Georgia–Florida; Alabama–Florida; Alabama–Mississippi.
const SC_GA = [
  [-83.11, 35.0], [-83.34, 34.68], [-82.88, 34.48], [-82.56, 33.94], [-81.93, 33.46], [-81.94, 33.34], [-81.74, 33.14],
  [-81.49, 33.01], [-81.41, 32.62], [-81.2, 32.47], [-81.11, 32.11], [-80.89, 32.03],
]
const GA_AL = [[-85.61, 34.98], [-85.19, 32.87], [-84.96, 32.42], [-85.06, 32.14], [-85.14, 31.84], [-85.05, 31.52], [-85.11, 31.19], [-85.0, 31.0]]
const GA_FL = [[-85.0, 31.0], [-84.86, 30.71], [-82.21, 30.57], [-82.17, 30.36], [-82.04, 30.37], [-82.04, 30.75], [-81.95, 30.83], [-81.44, 30.71]]
const AL_FL = [[-85.0, 31.0], [-87.6, 31.0], [-87.63, 30.85], [-87.4, 30.67], [-87.45, 30.53], [-87.37, 30.44], [-87.52, 30.28]]
const AL_MS = [[-88.2, 35.0], [-88.1, 34.89], [-88.47, 31.89], [-88.4, 30.37]]
const rev = (line) => [...line].reverse()

// ── The secession, December 1860 – April 1861 ──
const SOUTH_CAROLINA = [...NC_SC, ...SC_GA, [-80.5, 31.8], [-78.0, 33.4]]
const GEORGIA = [...rev(SC_GA), ...TN_SOUTH.slice(0, 2), ...GA_AL, ...GA_FL, [-80.8, 30.7], [-80.5, 31.8]]
const FLORIDA = [...rev(GA_FL), ...AL_FL, [-87.5, 29.5], [-84, 24.0], ...GULF_TO_KEYS.slice(4, -1), [-79.8, 25.6], [-80.5, 30.7]]
const ALABAMA = [...TN_SOUTH.slice(1, 3), ...AL_MS, [-88.4, 29.8], [-87.5, 29.8], ...rev(AL_FL), ...rev(GA_AL)]
const MISSISSIPPI = [...TN_SOUTH.slice(2), ...MS_AR.slice(1), ...MS_LA.slice(1), [-89.0, 30.1], [-88.4, 30.1], ...rev(AL_MS)]
const LOUISIANA = [[-91.17, 33.0], ...LA_NW, [-93.8, 28.5], [-88.8, 28.5], [-88.9, 30.0], [-89.4, 30.1], ...rev(MS_LA)]
// The seven states of the Deep South (Texas seceded 1 February 1861).
const DEEP_SOUTH = [
  ...NC_SC, ...TN_SOUTH, ...MS_AR.slice(1), [-94.04, 33.02], [-94.04, 33.55], [-94.36, 33.54], ...AR_TX_WEST.slice(1),
  ...GULF_TO_KEYS, [-77.5, 32.5], [-78.2, 33.6],
]
// Virginia (with West Virginia), and all eleven states.
const VIRGINIA = [...POTOMAC, ...WV_OUTER, ...VA_KY, ...VA_SOUTH]
const ELEVEN_STATES = [...POTOMAC, ...WV_OUTER, ...VA_KY, ...TN_KY_AR_MO, ...AR_TX_WEST, ...GULF_TO_KEYS, [-75, 33.5]]
// April 1865, after Appomattox and Johnston's surrender: Taylor's department (Alabama, Mississippi)
// and the Trans-Mississippi. May 1865: the Trans-Mississippi alone (Kirby Smith).
const AL_MS_WEST = [
  ...GA_AL, ...AL_FL, [-87.5, 29.0], [-94, 28.0], [-97, 25.5], [-100, 23], [-106, 29], ...rev(AR_TX_WEST),
  ...rev(TN_KY_AR_MO).slice(0, 6), [-89.73, 36.0], [-89.66, 35.89], [-89.96, 35.72], [-89.92, 35.51], [-90.17, 35.42], [-90.06, 35.14],
  ...rev(TN_SOUTH).slice(0, 3),
]
const TRANS_MISSISSIPPI = [
  [-91.64, 31.0], [-91.45, 30.8], [-91.2, 30.45], [-91.0, 30.1], [-90.5, 29.95], [-90.1, 29.9], [-89.6, 29.4], [-89.2, 29.0],
  [-94, 28.0], [-97, 25.5], [-100, 23], [-106, 29], ...rev(AR_TX_WEST), ...rev(TN_KY_AR_MO).slice(0, 6),
  [-89.73, 36.0], [-89.66, 35.89], [-89.96, 35.72], [-89.92, 35.51], [-90.17, 35.42], [-90.06, 35.14], ...MS_AR, ...MS_LA.slice(1, 14),
]

// ── Virginia ──
// Union-held northwestern Virginia (West Virginia): the B&O railroad and Grafton (June 1861);
// after Rich Mountain and the Kanawha (July 1861) all but the southeastern counties and the lower
// Shenandoah; without the Kanawha Valley while Loring held it (September 1862).
const WV_JUN_1861 = [[-78.8, 39.66], [-79.3, 39.35], [-79.9, 39.15], [-80.4, 39.1], [-80.85, 39.0], [-81.3, 38.95], [-81.8, 38.9], [-82.0, 39.5], [-80.5, 40.8], [-79.3, 40.0]]
const WV_1861 = [
  [-78.45, 39.62], [-78.75, 39.3], [-79.2, 38.95], [-79.6, 38.8], [-79.85, 38.6], [-80.15, 38.45], [-80.6, 38.3],
  [-81.19, 38.16], [-81.5, 37.95], [-81.9, 37.75], [-82.2, 37.6], [-82.9, 38.2], [-82.5, 39.5], [-80.5, 40.8], [-79.3, 40.0],
]
const WV_SEP_1862 = [
  [-78.45, 39.62], [-78.75, 39.3], [-79.2, 38.95], [-79.6, 38.8], [-79.85, 38.6], [-80.3, 38.65], [-80.9, 38.75],
  [-81.5, 38.85], [-82.1, 38.88], [-82.5, 39.5], [-80.5, 40.8], [-79.3, 40.0],
]
// Union-held northern Virginia and the lower Shenandoah: each front line runs from the Potomac (or
// the Rappahannock) west to the West Virginia line, and the shape is closed over Maryland.
const nova = (front) => [...front, [-79.3, 39.8], [-76.5, 39.8], [-76.6, 38.2]]
// March 1862: Johnston gone from Manassas to the Rappahannock; Banks up the Valley to Woodstock.
const NOVA_MAR_1862 = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.55, 38.62], [-77.8, 38.7], [-78.05, 38.85], [-78.3, 38.85], [-78.55, 38.8], [-78.9, 38.75]])
// April 1862: McDowell at Fredericksburg, Banks at Harrisonburg.
const NOVA_APR_1862 = nova([[-77.0, 38.3], [-77.45, 38.28], [-77.75, 38.5], [-78.1, 38.6], [-78.45, 38.65], [-78.75, 38.5], [-78.87, 38.42], [-79.15, 38.5]])
// May 1862: Jackson has swept the Valley to the Potomac; the Union keeps Fredericksburg, Manassas, Front Royal, Harpers Ferry.
const NOVA_MAY_1862 = nova([[-77.0, 38.3], [-77.45, 38.28], [-77.75, 38.5], [-78.0, 38.8], [-78.15, 38.95], [-77.95, 39.1], [-77.75, 39.3], [-77.6, 39.75]])
// June 1862: back to Strasburg; July 1862: Pope's army at Culpeper and Sperryville.
const NOVA_JUN_1862 = nova([[-77.0, 38.3], [-77.45, 38.28], [-77.75, 38.5], [-78.05, 38.75], [-78.2, 38.92], [-78.4, 38.97], [-78.7, 38.95]])
const NOVA_JUL_1862 = nova([[-77.0, 38.3], [-77.45, 38.28], [-77.75, 38.4], [-78.0, 38.42], [-78.2, 38.62], [-78.45, 38.68], [-78.65, 38.85], [-78.8, 38.85]])
// August 1862: after Second Bull Run, Centreville, Leesburg's edge and Winchester.
const NOVA_AUG_1862 = nova([[-77.0, 38.6], [-77.2, 38.68], [-77.43, 38.84], [-77.6, 39.05], [-77.9, 39.05], [-78.2, 39.1], [-78.4, 39.15]])
// November 1862: the Army of the Potomac at Falmouth, opposite Fredericksburg; from December also
// Winchester (Milroy, until June 1863).
const NOVA_NOV_1862 = nova([[-77.0, 38.3], [-77.45, 38.3], [-77.75, 38.5], [-78.0, 38.7], [-78.05, 38.85], [-77.9, 39.05], [-77.75, 39.3], [-77.6, 39.75]])
const NOVA_DEC_1862 = nova([[-77.0, 38.3], [-77.45, 38.3], [-77.75, 38.5], [-78.0, 38.7], [-78.05, 38.85], [-78.25, 38.95], [-78.5, 39.0], [-78.75, 38.95]])
// After Gettysburg: Meade on the Rappahannock (July–August, October 1863; summer 1864, the Union
// line in the north once the armies had gone south), then on the Rapidan at Culpeper.
const NOVA_RAPPAHANNOCK = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.6, 38.55], [-77.75, 38.55], [-78.0, 38.7], [-78.05, 38.85], [-77.9, 39.05], [-77.75, 39.3], [-77.6, 39.75]])
const NOVA_RAPIDAN = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.45, 38.35], [-77.62, 38.38], [-77.8, 38.35], [-78.0, 38.33], [-78.15, 38.4], [-78.25, 38.6], [-78.05, 38.85], [-77.9, 39.05], [-77.75, 39.3], [-77.6, 39.75]])
// May 1864: Grant from the Wilderness to Cold Harbor; the lower Valley held behind Hunter.
const NOVA_MAY_1864 = nova([
  [-77.0, 38.3], [-77.2, 38.12], [-77.0, 37.85], [-76.85, 37.55], [-77.05, 37.65], [-77.28, 37.6], [-77.45, 37.72], [-77.6, 37.95], [-77.8, 38.2], [-78.0, 38.33], [-78.15, 38.4],
  [-78.25, 38.6], [-78.3, 38.9], [-78.6, 38.9], [-78.85, 38.78],
])
// September 1864: Sheridan up the Valley to Harrisonburg after Winchester and Fisher's Hill; from
// October back at Cedar Creek; March 1865, after Waynesboro, to Staunton.
const NOVA_SEP_1864 = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.6, 38.55], [-77.75, 38.55], [-78.0, 38.7], [-78.3, 38.6], [-78.75, 38.35], [-78.95, 38.35], [-79.2, 38.45]])
const NOVA_OCT_1864 = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.6, 38.55], [-77.75, 38.55], [-78.0, 38.7], [-78.15, 38.9], [-78.35, 38.95], [-78.6, 38.9], [-78.85, 38.78]])
const NOVA_MAR_1865 = nova([[-77.0, 38.38], [-77.3, 38.5], [-77.6, 38.55], [-77.75, 38.55], [-78.0, 38.7], [-78.3, 38.55], [-78.85, 38.1], [-79.1, 38.1], [-79.4, 38.3]])

// Tidewater Virginia: Fort Monroe and Hampton (from 1861), the Peninsula (1862), Norfolk (May 1862).
const FORT_MONROE = [[-76.2, 37.02], [-76.28, 37.14], [-76.47, 37.12], [-76.56, 37.02], [-76.45, 36.97], [-76.3, 36.99]]
const PENINSULA_APR_1862 = [[-76.2, 37.02], [-76.35, 37.25], [-76.5, 37.25], [-76.6, 37.15], [-76.62, 37.03], [-76.45, 36.97], [-76.3, 36.99]] // the Warwick line at Yorktown
const PENINSULA_MAY_1862 = [
  [-76.2, 37.02], [-76.3, 37.25], [-76.4, 37.45], [-76.7, 37.5], [-76.8, 37.55], [-77.0, 37.65], [-77.2, 37.72], [-77.37, 37.78],
  [-77.38, 37.62], [-77.33, 37.52], [-77.25, 37.38], [-77.0, 37.3], [-76.75, 37.2], [-76.6, 37.05], [-76.45, 36.97],
] // to Seven Pines, Mechanicsville and Hanover Court House
const PENINSULA_JUN_1862 = [
  [-76.2, 37.02], [-76.3, 37.25], [-76.5, 37.32], [-76.75, 37.38], [-77.0, 37.42], [-77.25, 37.42], [-77.25, 37.32],
  [-77.0, 37.27], [-76.75, 37.2], [-76.6, 37.05], [-76.45, 36.97],
] // the Seven Days: back to Malvern Hill and Harrison's Landing
const PENINSULA_LOWER = [[-76.2, 37.02], [-76.3, 37.25], [-76.55, 37.33], [-76.78, 37.35], [-76.85, 37.25], [-76.75, 37.18], [-76.6, 37.05], [-76.45, 36.97]] // Yorktown and Williamsburg
const NORFOLK_1862 = [[-75.9, 36.95], [-76.25, 36.97], [-76.45, 36.97], [-76.6, 36.93], [-76.75, 36.8], [-76.7, 36.65], [-76.5, 36.55], [-75.8, 36.55]] // with Suffolk
const NORFOLK_1863 = [[-75.9, 36.95], [-76.45, 36.97], [-76.5, 36.85], [-76.45, 36.6], [-76.3, 36.55], [-75.8, 36.55]] // Suffolk given up, July 1863
// May 1864: Bermuda Hundred and City Point; from June the siege of Petersburg (Weldon Railroad
// August 1864, Fort Harrison north of the James September 1864, Hatcher's Run February 1865).
const JAMES_MAY_1864 = [
  [-76.2, 37.02], [-76.3, 37.25], [-76.55, 37.33], [-76.85, 37.55], [-77.0, 37.45], [-77.2, 37.42], [-77.38, 37.36],
  [-77.35, 37.27], [-77.25, 37.27], [-76.95, 37.2], [-76.6, 37.05], [-76.45, 36.97], [-76.6, 36.93], [-76.75, 36.8], [-76.45, 36.6], [-76.3, 36.55], [-75.8, 36.55], [-75.9, 36.95],
]
const JAMES_SIEGE = [
  [-76.2, 37.02], [-76.3, 37.25], [-76.55, 37.33], [-76.8, 37.35], [-77.0, 37.42], [-77.3, 37.45], [-77.37, 37.43],
  [-77.38, 37.33], [-77.37, 37.24], [-77.42, 37.17], [-77.52, 37.13], [-77.3, 37.0], [-77.0, 37.0], [-76.75, 36.85],
  [-76.45, 36.6], [-76.3, 36.55], [-75.8, 36.55], [-75.9, 36.95],
]
// Virginia's Eastern Shore, occupied November 1861.
const EASTERN_SHORE = [[-75.2, 38.1], [-75.75, 37.98], [-76.05, 37.9], [-76.1, 37.1], [-75.9, 37.05], [-75.4, 37.4], [-74.9, 37.9]]
// Lee in Maryland and Pennsylvania, end of June 1863: Hagerstown, Chambersburg, Cashtown, Heidlersburg.
const PENNSYLVANIA_JUN_1863 = [[-77.75, 39.3], [-78.25, 39.62], [-78.1, 40.0], [-77.75, 40.1], [-77.45, 40.05], [-77.2, 39.98], [-77.15, 39.85], [-77.35, 39.7], [-77.55, 39.5], [-77.7, 39.33]]

// ── The Carolinas, Georgia and Florida coast ──
const NC_FEB_1862 = [[-75.8, 36.55], [-76.3, 36.55], [-76.35, 36.35], [-76.6, 36.1], [-76.2, 35.8], [-75.9, 35.6], [-75.4, 35.0], [-75.0, 35.5], [-75.5, 36.6]] // Roanoke Island, Elizabeth City, Edenton
const NC_SOUNDS = [
  [-75.8, 36.55], [-76.45, 36.35], [-76.7, 36.05], [-76.95, 35.8], [-77.1, 35.55], [-77.2, 35.3], [-77.15, 35.05], [-77.0, 34.75],
  [-77.15, 34.6], [-76.5, 34.3], [-75.3, 35.0], [-75.4, 36.6],
] // + New Bern, Washington, Beaufort and Fort Macon, Plymouth (March–May 1862)
const NC_APR_1864 = [[-75.8, 36.55], [-76.3, 36.45], [-76.3, 36.2], [-76.1, 35.9], [-76.4, 35.4], [-76.8, 35.25], [-77.15, 35.2], [-77.15, 35.05], [-77.0, 34.75], [-77.15, 34.6], [-76.5, 34.3], [-75.3, 35.0], [-75.4, 36.6]] // Plymouth and Washington lost
const NC_NOV_1864 = [[-75.8, 36.55], [-76.3, 36.45], [-76.5, 36.15], [-76.85, 35.9], [-76.6, 35.6], [-76.8, 35.3], [-77.15, 35.2], [-77.15, 35.05], [-77.0, 34.75], [-77.15, 34.6], [-76.5, 34.3], [-75.3, 35.0], [-75.4, 36.6]] // Plymouth retaken, 31 October 1864
const WILMINGTON_FEB_1865 = [[-77.7, 33.7], [-78.15, 33.8], [-78.1, 34.1], [-78.05, 34.35], [-77.8, 34.4], [-77.6, 34.2]] // Fort Fisher (15 January) and Wilmington (22 February)
const PORT_ROYAL = [[-80.88, 32.06], [-80.84, 32.25], [-80.8, 32.42], [-80.75, 32.55], [-80.6, 32.55], [-80.4, 32.48], [-80.35, 32.3], [-80.5, 32.0]] // Hilton Head, Beaufort and the Sea Islands, November 1861
const PENSACOLA = [[-87.0, 30.3], [-87.15, 30.45], [-87.3, 30.48], [-87.45, 30.4], [-87.45, 30.25], [-87.0, 30.25]] // Fort Pickens throughout; Pensacola from May 1862
const NE_FLORIDA = [[-81.45, 30.75], [-81.6, 30.7], [-81.75, 30.45], [-81.75, 30.2], [-81.6, 29.95], [-81.45, 29.75], [-81.2, 29.7], [-81.2, 30.75]] // Jacksonville (February 1864), Fernandina, St Augustine

// ── Georgia and the Carolinas, 1864–65 ──
// Sherman's march to the sea: the path from Atlanta to Millen (end of November 1864) and Savannah
// (21 December). Then Savannah with Port Royal and Pocotaligo (January 1865); the path through
// South Carolina to Columbia and Winnsboro, Charleston and Georgetown (February); on through
// Cheraw and Fayetteville to Goldsboro, joining Schofield from Wilmington and New Bern (March).
const MARCH_NOV_1864 = [
  [-84.45, 33.95], [-83.9, 33.85], [-83.45, 33.7], [-83.0, 33.3], [-82.5, 33.15], [-82.0, 32.95], [-81.95, 32.75], [-82.4, 32.7],
  [-83.0, 32.75], [-83.4, 32.8], [-83.75, 33.15], [-84.15, 33.4], [-84.5, 33.6],
]
const MARCH_DEC_1864 = [
  [-84.45, 33.95], [-83.9, 33.85], [-83.45, 33.7], [-83.0, 33.3], [-82.5, 33.15], [-82.0, 33.05], [-81.6, 32.6], [-81.15, 32.25],
  [-80.9, 32.05], [-80.7, 31.9], [-81.2, 31.7], [-81.5, 31.85], [-82.0, 32.4], [-82.6, 32.6], [-83.2, 32.7], [-83.75, 33.15], [-84.15, 33.4], [-84.5, 33.6],
]
const SAVANNAH_JAN_1865 = [[-81.15, 32.45], [-81.35, 32.2], [-81.35, 31.95], [-81.15, 31.75], [-80.7, 31.85], [-80.3, 32.35], [-80.6, 32.6], [-80.95, 32.65]]
const CAROLINAS_FEB_1865 = [
  [-81.35, 31.95], [-81.35, 32.3], [-81.5, 32.8], [-81.4, 33.3], [-81.45, 33.6], [-81.3, 34.0], [-81.3, 34.4], [-80.9, 34.6],
  [-80.4, 34.55], [-80.55, 34.2], [-80.8, 33.7], [-80.5, 33.35], [-80.0, 33.1], [-79.6, 33.15], [-79.2, 33.35], [-78.9, 33.2],
  [-79.6, 32.5], [-80.7, 31.85], [-81.15, 31.75],
]
const CAROLINAS_MAR_1865 = [
  [-81.35, 31.95], [-81.35, 32.3], [-81.5, 32.8], [-81.4, 33.3], [-81.45, 33.6], [-81.3, 34.0], [-81.3, 34.4], [-80.9, 34.65],
  [-80.1, 34.85], [-79.5, 35.0], [-78.95, 35.25], [-78.4, 35.45], [-78.05, 35.55], [-77.6, 35.6], [-77.1, 35.8], [-76.6, 36.2],
  [-76.0, 36.55], [-75.4, 36.6], [-75.3, 35.0], [-77.6, 33.8], [-78.9, 33.2], [-79.6, 32.5], [-80.7, 31.85], [-81.15, 31.75],
]

// ── Tennessee, northern Mississippi and Alabama, northern Georgia ──
// Union-held land in the West: each shape runs from Kentucky (Union) south to the front.
// The Kentucky line on the north side, and the Mississippi (Tennessee–Arkansas) on the west.
const KY_N = [[-82.5, 37.3], [-82.5, 38.0], [-89.7, 37.4], [-89.7, 36.5]]
const TN_AR = [[-89.73, 36.0], [-89.66, 35.89], [-89.96, 35.72], [-89.92, 35.51], [-90.17, 35.42], [-90.06, 35.14], [-90.31, 35.0]]
const west = (front) => [...KY_N, ...TN_AR, ...front]
// February 1862: Forts Henry and Donelson, Clarksville, Nashville (25 February).
const TN_FEB_1862 = [[-88.1, 36.9], [-88.1, 36.35], [-87.85, 36.3], [-87.4, 36.15], [-87.0, 35.98], [-86.5, 35.95], [-86.2, 36.1], [-85.95, 36.35], [-85.8, 36.7], [-85.8, 37.2]]
// March 1862: Middle Tennessee to Columbia and Shelbyville; up the Tennessee to Pittsburg Landing.
const TN_MAR_1862 = [[-88.1, 36.9], [-88.05, 36.4], [-88.2, 35.8], [-88.3, 35.25], [-88.0, 35.2], [-87.5, 35.4], [-87.05, 35.55], [-86.45, 35.45], [-86.0, 35.6], [-85.7, 35.85], [-85.5, 36.2], [-85.4, 36.7], [-85.4, 37.2]]
// April 1862: Island No. 10 and Shiloh; Mitchel takes northern Alabama (Huntsville 11 April) to Bridgeport.
const TN_APR_1862 = [
  [-89.6, 36.25], [-89.25, 36.25], [-89.2, 36.5], [-88.05, 36.5], [-88.05, 36.3], [-88.15, 35.8], [-88.3, 35.3], [-88.45, 35.05],
  [-88.2, 34.85], [-87.75, 34.7], [-87.3, 34.6], [-86.95, 34.55], [-86.2, 34.5], [-85.85, 34.75], [-85.7, 34.95], [-85.6, 35.2],
  [-85.55, 35.6], [-85.45, 36.0], [-85.35, 36.6], [-85.3, 37.2], [-89.7, 37.3], [-89.7, 36.25],
]
// May 1862: + Corinth (30 May).
const TN_MAY_1862 = [
  [-89.6, 36.25], [-89.25, 36.25], [-89.2, 36.5], [-88.05, 36.5], [-88.05, 36.3], [-88.15, 35.8], [-88.4, 35.3], [-88.55, 35.2],
  [-88.7, 34.9], [-88.4, 34.75], [-88.15, 34.8], [-87.75, 34.7], [-87.3, 34.6], [-86.95, 34.55], [-86.2, 34.5], [-85.85, 34.75],
  [-85.7, 34.95], [-85.6, 35.2], [-85.55, 35.6], [-85.45, 36.0], [-85.35, 36.6], [-85.3, 37.2], [-89.7, 37.3], [-89.7, 36.25],
]
// June–August 1862: + Memphis, Fort Pillow and West Tennessee; Cumberland Gap (18 June).
const TN_JUN_1862 = west([
  [-89.5, 34.98], [-88.9, 34.98], [-88.75, 34.85], [-88.6, 34.7], [-88.2, 34.78], [-87.7, 34.7], [-87.3, 34.6], [-86.95, 34.55],
  [-86.2, 34.5], [-85.85, 34.75], [-85.7, 34.95], [-85.6, 35.2], [-85.55, 35.6], [-85.45, 36.0], [-85.0, 36.3], [-84.0, 36.45], [-83.6, 36.6], [-83.5, 37.0],
])
// September–October 1862: Buell gone north after Bragg; West Tennessee, the Cumberland to Nashville.
const TN_SEP_1862 = west([
  [-89.5, 34.98], [-88.9, 34.98], [-88.75, 34.8], [-88.35, 34.85], [-88.2, 35.3], [-88.1, 35.8], [-87.85, 36.2], [-87.4, 36.2],
  [-87.0, 36.0], [-86.6, 35.98], [-86.4, 36.15], [-86.3, 36.65], [-86.3, 37.2],
])
// November–December 1862: + Grant down the Mississippi Central to Holly Springs and the Tallahatchie.
const TN_NOV_1862 = west([
  [-90.1, 34.75], [-89.6, 34.5], [-89.2, 34.6], [-88.9, 34.8], [-88.75, 34.8], [-88.35, 34.85], [-88.2, 35.3], [-88.1, 35.8],
  [-87.85, 36.2], [-87.4, 36.2], [-87.0, 36.0], [-86.6, 35.98], [-86.4, 36.15], [-86.3, 36.65], [-86.3, 37.2],
])
// January–May 1863: after Stones River, Franklin and Murfreesboro.
const TN_JAN_1863 = west([
  [-89.5, 34.98], [-88.9, 34.98], [-88.7, 34.8], [-88.35, 34.85], [-88.2, 35.3], [-88.0, 35.7], [-87.5, 35.95], [-87.0, 35.85],
  [-86.6, 35.78], [-86.4, 35.75], [-86.1, 35.85], [-85.85, 36.1], [-85.65, 36.6], [-85.6, 37.2],
])
// June 1863: Tullahoma, half done (Shelbyville, Manchester).
const TN_JUN_1863 = west([
  [-89.5, 34.98], [-88.9, 34.98], [-88.7, 34.8], [-88.35, 34.85], [-88.2, 35.3], [-88.0, 35.7], [-87.5, 35.95], [-87.0, 35.85],
  [-86.7, 35.55], [-86.45, 35.45], [-86.1, 35.45], [-85.85, 35.7], [-85.65, 36.0], [-85.5, 36.6], [-85.5, 37.2],
])
// July–August 1863: to the Tennessee River and northern Alabama (Huntsville 13 July), Bridgeport.
const TN_JUL_1863 = west([
  [-89.5, 34.98], [-88.9, 34.98], [-88.7, 34.8], [-88.2, 34.9], [-87.6, 35.0], [-87.2, 34.95], [-87.05, 34.65], [-86.6, 34.6],
  [-86.2, 34.55], [-85.85, 34.75], [-85.7, 34.95], [-85.5, 35.15], [-85.35, 35.5], [-85.1, 35.75], [-84.9, 36.1], [-84.6, 36.4], [-84.3, 36.6], [-84.3, 37.2],
])
// The northern Alabama line from July 1863, and East Tennessee's line with North Carolina.
const N_ALABAMA = [[-87.6, 35.0], [-87.2, 34.95], [-87.05, 34.65], [-86.6, 34.6], [-86.2, 34.55], [-85.85, 34.75], [-85.7, 34.95]]
const TN_NC = [[-84.32, 34.99], [-84.02, 35.3], [-83.88, 35.52], [-83.49, 35.57], [-83.16, 35.76], [-82.99, 35.77], [-82.91, 35.93]]
const CORINTH = [[-89.5, 34.98], [-88.9, 34.98], [-88.7, 34.8], [-88.2, 34.9]]
const NO_CORINTH = [[-89.5, 34.98], [-88.2, 34.98]]
// September–October 1863: Chattanooga (besieged after Chickamauga), Knoxville, Cumberland Gap and
// East Tennessee up to Greeneville.
const TN_SEP_1863 = west([
  ...CORINTH, ...N_ALABAMA, [-85.45, 35.05], [-85.35, 35.07], [-85.27, 35.03], [-85.2, 35.1], [-85.1, 35.3], [-84.75, 35.5],
  [-84.45, 35.75], [-84.0, 35.7], [-83.9, 35.55], ...TN_NC.slice(3), [-82.75, 36.1], [-82.85, 36.35], [-82.95, 36.62], [-83.68, 36.62], [-83.6, 37.2],
])
// November 1863: Missionary Ridge (25 November) frees Chattanooga; Longstreet besieges Knoxville
// (a pocket of its own, below) and holds the valley from Loudon.
const TN_NOV_1863 = west([
  ...CORINTH, ...N_ALABAMA, [-85.3, 34.98], [-84.9, 34.99], [-84.75, 35.3], [-84.85, 35.6], [-84.5, 35.9], [-84.3, 36.2],
  [-83.67, 36.6], [-83.6, 37.2],
])
const KNOXVILLE = [[-84.02, 35.9], [-83.85, 35.9], [-83.85, 36.03], [-84.02, 36.03]]
// December 1863 – April 1864: all of East Tennessee to Strawberry Plains and Dandridge; Longstreet
// winters around Morristown and Greeneville. Corinth given up in January 1864.
const etn = (northAl, ne) => west([...northAl, ...N_ALABAMA, [-85.6, 34.98], ...TN_NC, ...ne])
const ETN_DANDRIDGE = [[-83.2, 35.85], [-83.4, 36.05], [-83.5, 36.25], [-83.65, 36.55], [-83.7, 36.65], [-83.6, 37.2]]
const ETN_BULLS_GAP = [[-82.9, 35.95], [-82.85, 36.2], [-82.95, 36.62], [-83.68, 36.62], [-83.6, 37.2]] // Bull's Gap and Greeneville, 1864
const TN_DEC_1863 = etn(CORINTH, ETN_DANDRIDGE)
const TN_JAN_1864 = etn(NO_CORINTH, ETN_DANDRIDGE)
// The Atlanta campaign: Union-held northern Georgia at the end of May (Dallas, New Hope Church,
// Rome), June (Kennesaw), July–August (the Chattahoochee and Atlanta's outskirts), September–October
// (Atlanta, 2 September). From November, after Sherman cut loose: the Dalton line.
const georgia = (front, ne = ETN_BULLS_GAP) => west([...NO_CORINTH, ...N_ALABAMA, ...front, ...TN_NC, ...ne])
const GA_MAY_1864 = georgia([[-85.6, 34.5], [-85.3, 34.2], [-85.0, 33.95], [-84.85, 33.9], [-84.7, 34.05], [-84.55, 34.2], [-84.4, 34.5], [-84.32, 34.99]])
const GA_JUN_1864 = georgia([[-85.6, 34.5], [-85.3, 34.2], [-85.0, 33.95], [-84.75, 33.85], [-84.6, 33.92], [-84.45, 34.05], [-84.3, 34.3], [-84.32, 34.99]])
const GA_JUL_1864 = georgia([[-85.6, 34.4], [-85.2, 34.15], [-84.85, 33.7], [-84.6, 33.7], [-84.45, 33.72], [-84.38, 33.8], [-84.25, 33.78], [-84.1, 33.85], [-84.2, 34.05], [-84.35, 34.3], [-84.32, 34.99]])
const GA_SEP_1864 = georgia([[-85.6, 34.4], [-85.2, 34.15], [-84.95, 33.85], [-84.85, 33.65], [-84.6, 33.55], [-84.4, 33.5], [-84.2, 33.6], [-84.1, 33.85], [-84.2, 34.05], [-84.35, 34.3], [-84.32, 34.99]])
const GA_DALTON = [[-85.6, 34.6], [-85.0, 34.6], [-84.6, 34.8], [-84.32, 34.99]]
const GA_NOV_1864 = georgia(GA_DALTON, ETN_DANDRIDGE) // Breckinridge drives the Union back from Bull's Gap, 13 November
const GA_DEC_1864 = georgia(GA_DALTON)
// Hood in Middle Tennessee, end of November 1864: from the crossing at Florence to Franklin
// (Murfreesboro, Decatur and the railroad stay Union).
const HOOD_NOV_1864 = [[-87.9, 34.65], [-87.95, 35.1], [-87.6, 35.5], [-87.2, 35.85], [-86.95, 35.95], [-86.75, 35.92], [-86.6, 35.75], [-86.65, 35.35], [-86.85, 35.0], [-87.1, 34.72], [-87.4, 34.6]]
// Southern Kentucky, September 1861 – January 1862: Columbus, Bowling Green, Mill Springs and
// Cumberland Gap (Mill Springs lost 19 January 1862).
const KENTUCKY_1861 = [
  [-89.3, 36.4], [-89.3, 36.55], [-89.15, 36.85], [-88.75, 36.85], [-88.2, 36.75], [-87.6, 36.95], [-86.9, 37.0], [-86.4, 37.15],
  [-85.95, 37.25], [-85.6, 37.0], [-85.1, 36.95], [-84.75, 37.05], [-84.35, 36.85], [-83.9, 36.75], [-83.65, 36.6], [-83.65, 36.4],
]
const KENTUCKY_JAN_1862 = [
  [-89.3, 36.4], [-89.3, 36.55], [-89.15, 36.85], [-88.75, 36.85], [-88.2, 36.75], [-87.6, 36.95], [-86.9, 37.0], [-86.4, 37.15],
  [-85.95, 37.25], [-85.6, 37.0], [-85.4, 36.95], [-85.4, 36.4],
]
// Bragg and Kirby Smith in Kentucky, September 1862: Cumberland Gap, Richmond, Lexington, Frankfort,
// Bardstown, Munfordville.
const KENTUCKY_SEP_1862 = [
  [-83.65, 36.62], [-83.45, 37.1], [-83.8, 37.75], [-84.0, 38.1], [-84.3, 38.45], [-84.75, 38.35], [-85.1, 38.25], [-85.45, 38.0],
  [-85.6, 37.75], [-85.85, 37.4], [-85.95, 37.1], [-85.85, 36.65], [-85.0, 36.55], [-84.0, 36.55],
]

// ── The Mississippi and Louisiana ──
// New Orleans (taken 25–29 April 1862); up the river to Baton Rouge (May–August 1862); Lafourche
// (October 1862); Baton Rouge again (December 1862); the Teche to Opelousas (April 1863); the
// siege of Port Hudson (May–July 1863); Taylor's raid into Lafourche (June 1863); New Iberia
// (October 1863 – January 1864); the Red River to Alexandria (March–April 1864); Morganza after.
const NEW_ORLEANS_APR_1862 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.15, 30.05], [-90.3, 29.95], [-90.15, 29.75], [-89.9, 29.5], [-89.6, 29.2], [-89.4, 28.6]]
const NEW_ORLEANS_MAY_1862 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.4, 30.1], [-90.55, 30.1], [-91.0, 30.35], [-91.15, 30.55], [-91.3, 30.45], [-91.0, 30.0], [-90.6, 29.85], [-90.25, 29.65], [-89.9, 29.4], [-89.4, 28.6]]
const NEW_ORLEANS_AUG_1862 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-90.95, 30.15], [-91.05, 30.05], [-90.6, 29.8], [-90.25, 29.65], [-89.9, 29.4], [-89.4, 28.6]]
const LAFOURCHE_OCT_1862 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-90.95, 30.15], [-91.1, 30.0], [-91.25, 29.75], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_DEC_1862 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.15, 30.55], [-91.3, 30.45], [-91.2, 30.2], [-91.25, 29.75], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_APR_1863 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.15, 30.55], [-91.3, 30.45], [-92.1, 30.6], [-92.2, 30.2], [-91.9, 29.95], [-91.7, 29.65], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_MAY_1863 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.05, 30.8], [-91.35, 30.85], [-91.3, 30.45], [-91.2, 30.2], [-91.25, 29.75], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_JUN_1863 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.05, 30.8], [-91.35, 30.85], [-91.3, 30.45], [-91.0, 30.1], [-90.6, 29.95], [-90.35, 29.8], [-90.1, 29.5], [-89.9, 29.4], [-89.4, 28.6]]
const LOUISIANA_JUL_1863 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.05, 30.85], [-91.35, 30.9], [-91.6, 30.8], [-91.3, 30.45], [-91.2, 30.2], [-91.25, 29.75], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_OCT_1863 = [[-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.05, 30.85], [-91.35, 30.9], [-91.6, 30.8], [-91.3, 30.45], [-91.55, 30.25], [-91.85, 30.05], [-91.95, 29.9], [-91.85, 29.6], [-91.4, 29.2], [-90.5, 28.6]]
const LOUISIANA_MAR_1864 = [
  [-88.8, 28.6], [-88.9, 29.6], [-89.3, 30.0], [-89.7, 30.1], [-89.95, 30.1], [-90.45, 30.1], [-91.0, 30.35], [-91.05, 30.85], [-91.35, 30.9], [-91.6, 31.0],
  [-91.85, 31.1], [-92.2, 31.3], [-92.45, 31.42], [-92.6, 31.3], [-92.35, 31.1], [-92.1, 30.75], [-92.05, 30.5], [-92.0, 30.2],
  [-91.95, 29.9], [-91.85, 29.6], [-91.4, 29.2], [-90.5, 28.8],
]
// The Mississippi itself. Helena (July 1862 – June 1863); the west bank opposite Vicksburg (Lake
// Providence, Milliken's Bend, Young's Point from February 1863, down to Hard Times in April); the
// siege of Vicksburg (May–June 1863); from July 1863 a Union strip along both banks from Memphis to
// Port Hudson (Vicksburg, Natchez), cutting the Confederacy in two.
const HELENA = [[-90.6, 34.75], [-90.95, 34.7], [-90.95, 34.35], [-90.6, 34.3]]
const WEST_BANK_FEB_1863 = [[-91.15, 32.95], [-91.35, 32.85], [-91.3, 32.4], [-91.0, 32.3], [-91.05, 32.6], [-91.1, 32.9]]
const WEST_BANK_APR_1863 = [[-91.15, 32.95], [-91.35, 32.85], [-91.3, 32.0], [-91.1, 31.95], [-91.05, 32.3], [-91.05, 32.6], [-91.1, 32.9]]
const VICKSBURG_SIEGE = [[-91.15, 32.95], [-91.35, 32.85], [-91.3, 32.0], [-91.1, 31.9], [-90.9, 31.95], [-90.75, 32.15], [-90.65, 32.35], [-90.75, 32.5], [-90.9, 32.55], [-91.05, 32.6], [-91.1, 32.9]]
const VICKSBURG = [[-90.93, 32.28], [-90.8, 32.28], [-90.8, 32.4], [-90.93, 32.4]] // the besieged town, May–June 1863
const PORT_HUDSON = [[-91.32, 30.64], [-91.2, 30.64], [-91.2, 30.74], [-91.32, 30.74]]
const MISSISSIPPI_RIVER = [
  [-90.31, 35.0], [-89.95, 35.0], [-90.3, 34.5], [-90.65, 34.0], [-90.8, 33.5], [-90.85, 33.0], [-90.75, 32.65], [-90.6, 32.45],
  [-90.7, 32.2], [-90.85, 31.9], [-91.15, 31.6], [-91.3, 31.2], [-91.15, 30.95], [-91.05, 30.8], [-91.4, 30.85], [-91.75, 31.05],
  [-91.65, 31.4], [-91.65, 31.7], [-91.45, 32.0], [-91.35, 32.4], [-91.35, 32.9], [-91.4, 33.4], [-91.4, 33.8], [-91.2, 34.2],
  [-90.95, 34.55], [-90.6, 34.95],
]
const MOBILE_APR_1865 = [[-88.45, 30.2], [-88.3, 30.5], [-88.25, 30.85], [-87.95, 30.95], [-87.6, 30.95], [-87.5, 30.4], [-87.5, 30.2]] // Spanish Fort, Blakely, Mobile (12 April 1865)

// ── Arkansas, Missouri, Texas and the Southwest ──
const ARKANSAS_FEB_1862 = [[-94.7, 36.55], [-94.6, 36.0], [-94.0, 35.95], [-93.75, 36.2], [-93.7, 36.55]] // Curtis at Fayetteville; Pea Ridge (7–8 March)
const ARKANSAS_MAY_1862 = [[-92.6, 36.55], [-92.3, 35.95], [-91.75, 35.55], [-91.2, 35.55], [-91.0, 35.9], [-91.2, 36.55]] // Curtis at Batesville on the White River
const ARKANSAS_DEC_1862 = [[-94.7, 36.55], [-94.6, 35.85], [-94.0, 35.8], [-93.7, 36.0], [-93.6, 36.55]] // after Prairie Grove (7 December)
// From September 1863 (Fort Smith 1 September, Little Rock 10 September, Pine Bluff): Arkansas
// north of the Arkansas River.
const ARKANSAS_SEP_1863 = [
  [-94.7, 36.55], [-94.45, 35.35], [-94.45, 35.1], [-93.9, 35.1], [-93.2, 35.12], [-92.75, 34.95], [-92.4, 34.6], [-92.1, 34.15],
  [-91.6, 34.0], [-91.08, 33.98], [-90.94, 34.22], [-90.57, 34.43], [-90.45, 34.74], ...TN_AR.slice().reverse(), [-89.7, 36.55],
]
// Price in Missouri after Wilson's Creek (10 August 1861): the southwest; to Lexington on the
// Missouri in September; only the far corner in October–November (Frémont at Springfield); the
// southwest again until Curtis drives him out (Springfield, 13 February 1862).
const MISSOURI_AUG_1861 = [[-94.62, 36.45], [-94.62, 37.65], [-93.7, 37.75], [-92.9, 37.5], [-92.6, 37.0], [-92.4, 36.45]]
const MISSOURI_SEP_1861 = [[-94.62, 36.45], [-94.62, 39.1], [-94.1, 39.25], [-93.7, 39.25], [-93.4, 38.9], [-93.1, 38.3], [-92.9, 37.6], [-92.6, 37.0], [-92.4, 36.45]]
const MISSOURI_OCT_1861 = [[-94.62, 36.45], [-94.62, 37.2], [-94.0, 37.25], [-93.6, 36.9], [-93.4, 36.45]]
// Confederate Arizona: New Mexico Territory south of 34°N (Mesilla, July 1861; Tucson, February
// 1862); Sibley up the Rio Grande to Albuquerque and Santa Fe (March 1862, until Glorieta); only
// the Mesilla valley after Tucson was given up (May–June 1862).
const ARIZONA = [[-114.4, 34.0], [-103.06, 34.0], [-103.06, 32.0], [-106.62, 32.0], [-106.6, 31.0], [-114.8, 31.0], [-114.8, 32.5], [-114.72, 32.72], [-114.55, 33.0], [-114.6, 33.4]]
const RIO_GRANDE_MAR_1862 = [[-107.3, 34.0], [-106.9, 35.0], [-106.6, 35.3], [-106.1, 35.85], [-105.75, 35.75], [-105.95, 35.2], [-106.5, 34.6], [-106.6, 34.0]]
const MESILLA = [[-107.6, 33.3], [-106.2, 33.3], [-106.0, 32.0], [-106.62, 32.0], [-106.6, 31.0], [-107.6, 31.0]]
// The lower Rio Grande: Brownsville to Rio Grande City (November 1863 – July 1864).
const BROWNSVILLE = [[-97.0, 26.3], [-97.0, 25.8], [-97.5, 25.7], [-98.0, 25.9], [-99.1, 26.3], [-99.0, 26.55], [-98.5, 26.45], [-97.9, 26.4], [-97.4, 26.35]]

const state = (name, from, to, draw) => [name, from, to, { draw, within: IN_1860, as: name, wikidata: null, member: '' }]
const conf = (from, to, draw) => [CSA, from, to, { draw, within: IN_1860, ...csa }]
const union = (from, to, draw) => [US, from, to, { draw, within: IN_1860, ...usa }]

const FIXES = [
  // The source's yearly Confederacy goes (its coast is not the United States' coast: a restore
  // alone would leave slivers of it), and the United States as in 1860 is restored over the war.
  [CSA, 1861, 1865, { drop: true }],
  [US, '1860-12', '1865-05', { restore: 1860 }],

  // ── Secession ──
  state('Republic of South Carolina', '1860-12', '1861-01', SOUTH_CAROLINA), // seceded 20 December 1860
  state('Republic of Mississippi', '1861-01', '1861-01', MISSISSIPPI), // 9 January 1861
  state('Republic of Florida', '1861-01', '1861-01', FLORIDA), // 10 January (Fort Pickens and Key West stay Union)
  state('Republic of Alabama', '1861-01', '1861-01', ALABAMA), // 11 January
  state('Republic of Georgia', '1861-01', '1861-01', GEORGIA), // 19 January
  state('Republic of Louisiana', '1861-01', '1861-01', LOUISIANA), // 26 January
  conf('1861-02', '1861-04', DEEP_SOUTH), // Montgomery, 4–8 February 1861; Texas seceded 1 February
  conf('1861-04', '1861-04', VIRGINIA), // Fort Sumter 12–13 April; Virginia secedes 17 April, allied with the Confederacy 25 April
  conf('1861-05', '1865-03', ELEVEN_STATES), // + Arkansas (6 May), Tennessee (league 7 May), North Carolina (20 May)
  conf('1865-04', '1865-04', AL_MS_WEST), // Richmond falls 3 April, Lee surrenders at Appomattox 9 April, Johnston 26 April
  conf('1865-05', '1865-05', TRANS_MISSISSIPPI), // Taylor surrenders 4 May; Kirby Smith's terms 26 May (signed 2 June)

  // ── The Union takes ground back: Virginia ──
  union('1861-05', '1862-03', FORT_MONROE), // held throughout; Hampton and Newport News from May 1861
  union('1861-06', '1861-06', WV_JUN_1861), // Philippi, 3 June 1861; the Wheeling government
  union('1861-07', '1862-08', WV_1861), // Rich Mountain (11 July), Charleston (25 July) and Gauley Bridge
  union('1862-09', '1862-09', WV_SEP_1862), // Loring takes the Kanawha Valley (Charleston 13 September)
  union('1862-10', '1865-03', WV_1861), // Charleston retaken 30 October 1862
  union('1861-11', '1865-03', EASTERN_SHORE), // Lockwood's expedition, November 1861
  union('1862-03', '1862-03', NOVA_MAR_1862), // Johnston leaves Manassas (9 March); Winchester (12 March), Kernstown
  union('1862-04', '1862-04', NOVA_APR_1862), // Fredericksburg (18 April), Harrisonburg
  union('1862-04', '1862-04', PENINSULA_APR_1862), // McClellan lands, siege of Yorktown
  union('1862-05', '1862-05', NOVA_MAY_1862), // Jackson's Valley campaign: Front Royal, Winchester (23–25 May)
  union('1862-05', '1862-05', PENINSULA_MAY_1862), // Williamsburg (5 May), Seven Pines (31 May)
  union('1862-05', '1863-06', NORFOLK_1862), // Norfolk abandoned 10 May 1862
  union('1862-06', '1862-06', NOVA_JUN_1862), // Cross Keys and Port Republic; Jackson leaves the Valley
  union('1862-06', '1862-07', PENINSULA_JUN_1862), // the Seven Days (25 June – 1 July), Harrison's Landing
  union('1862-07', '1862-07', NOVA_JUL_1862), // Pope at Culpeper (12 July)
  union('1862-08', '1862-08', NOVA_AUG_1862), // Second Bull Run (28–30 August)
  union('1862-08', '1864-04', PENINSULA_LOWER), // the Peninsula evacuated in August 1862, Yorktown and Williamsburg kept
  // September–October 1862: Lee in Maryland (Antietam 17 September) and back in the lower Valley.
  union('1862-11', '1862-11', NOVA_NOV_1862), // McClellan crosses the Potomac; Burnside at Falmouth
  union('1862-12', '1863-05', NOVA_DEC_1862), // Fredericksburg (13 December), Chancellorsville (May 1863); Milroy at Winchester
  // June 1863: Lee in Pennsylvania (Second Winchester 14 June); see the Confederate raids below.
  union('1863-07', '1863-08', NOVA_RAPPAHANNOCK), // Gettysburg (1–3 July); Lee behind the Rappahannock
  union('1863-07', '1864-04', NORFOLK_1863),
  union('1863-09', '1863-09', NOVA_RAPIDAN), // Culpeper, 13 September 1863
  union('1863-10', '1863-10', NOVA_RAPPAHANNOCK), // Bristoe Station: Meade falls back
  union('1863-11', '1864-04', NOVA_RAPIDAN), // Rappahannock Station (7 November), Mine Run; winter at Brandy Station
  union('1864-05', '1864-05', NOVA_MAY_1864), // the Wilderness, Spotsylvania, North Anna, Cold Harbor
  union('1864-05', '1864-05', JAMES_MAY_1864), // Butler at Bermuda Hundred and City Point (5 May)
  union('1864-06', '1864-08', NOVA_RAPPAHANNOCK), // Hunter driven from Lynchburg (18 June); Early's raid (July)
  union('1864-06', '1865-03', JAMES_SIEGE), // the siege of Petersburg (from 15 June 1864)
  union('1864-09', '1864-09', NOVA_SEP_1864), // Third Winchester (19 September), Fisher's Hill (22 September)
  union('1864-10', '1865-02', NOVA_OCT_1864), // Cedar Creek (19 October)
  union('1865-03', '1865-03', NOVA_MAR_1865), // Waynesboro (2 March 1865)

  // ── The Carolinas, Georgia and Florida ──
  union('1861-11', '1864-12', PORT_ROYAL), // Port Royal Sound, 7 November 1861
  union('1862-02', '1862-02', NC_FEB_1862), // Roanoke Island (8 February 1862)
  union('1862-03', '1864-03', NC_SOUNDS), // New Bern (14 March 1862)
  union('1864-04', '1864-10', NC_APR_1864), // Plymouth retaken by the Confederates (20 April 1864)
  union('1864-11', '1865-02', NC_NOV_1864),
  union('1865-02', '1865-02', WILMINGTON_FEB_1865),
  union('1862-05', '1865-03', PENSACOLA), // Pensacola abandoned 9 May 1862
  union('1864-02', '1865-03', NE_FLORIDA), // Jacksonville, 7 February 1864 (Olustee 20 February)
  union('1864-11', '1864-11', MARCH_NOV_1864), // Sherman leaves Atlanta 15 November; Milledgeville 23 November
  union('1864-12', '1864-12', MARCH_DEC_1864), // Savannah, 21 December 1864
  union('1865-01', '1865-01', SAVANNAH_JAN_1865), // Pocotaligo (14 January 1865)
  union('1865-02', '1865-02', CAROLINAS_FEB_1865), // Columbia (17 February), Charleston (18 February)
  union('1865-03', '1865-03', CAROLINAS_MAR_1865), // Cheraw, Fayetteville (11 March), Bentonville, Goldsboro (23 March)

  // ── Tennessee, Mississippi, Alabama, Georgia ──
  union('1862-02', '1862-02', TN_FEB_1862), // Fort Henry (6 February), Fort Donelson (16 February), Nashville (25 February)
  union('1862-03', '1862-03', TN_MAR_1862),
  union('1862-04', '1862-04', TN_APR_1862), // Shiloh (6–7 April), Island No. 10 (7 April), Huntsville (11 April)
  union('1862-05', '1862-05', TN_MAY_1862), // Corinth (30 May)
  union('1862-06', '1862-08', TN_JUN_1862), // Memphis (6 June), Cumberland Gap (18 June)
  union('1862-09', '1862-10', TN_SEP_1862), // Bragg's invasion of Kentucky; Iuka, Corinth (3–4 October), Perryville (8 October)
  union('1862-11', '1862-12', TN_NOV_1862), // Grant at Holly Springs and Oxford; Stones River (31 December)
  union('1863-01', '1863-05', TN_JAN_1863), // Murfreesboro, 4 January 1863
  union('1863-06', '1863-06', TN_JUN_1863), // the Tullahoma campaign (from 24 June)
  union('1863-07', '1863-08', TN_JUL_1863), // Bragg back at Chattanooga
  union('1863-09', '1863-10', TN_SEP_1863), // Knoxville (2 September), Chattanooga (9 September), Chickamauga (19–20 September)
  union('1863-11', '1863-11', TN_NOV_1863), // Chattanooga (23–25 November); Knoxville besieged
  union('1863-11', '1863-11', KNOXVILLE),
  union('1863-12', '1863-12', TN_DEC_1863), // Longstreet gives up the siege (4 December)
  union('1864-01', '1864-04', TN_JAN_1864),
  union('1864-05', '1864-05', GA_MAY_1864), // Sherman's Atlanta campaign: Dalton, Resaca, Rome, New Hope Church
  union('1864-06', '1864-06', GA_JUN_1864), // Kennesaw Mountain (27 June)
  union('1864-07', '1864-08', GA_JUL_1864), // the Chattahoochee; Peachtree Creek, Atlanta, Ezra Church
  union('1864-09', '1864-10', GA_SEP_1864), // Atlanta (2 September); Hood turns north
  union('1864-11', '1864-11', GA_NOV_1864), // Hood in Tennessee, see below
  union('1864-12', '1865-05', GA_DEC_1864), // Franklin and Nashville (15–16 December): Hood driven out

  // ── The Mississippi and Louisiana ──
  union('1862-04', '1862-04', NEW_ORLEANS_APR_1862), // Farragut takes New Orleans (25–29 April 1862)
  union('1862-05', '1862-07', NEW_ORLEANS_MAY_1862), // Baton Rouge (9 May)
  union('1862-08', '1862-09', NEW_ORLEANS_AUG_1862), // Baton Rouge given up after the battle (5–21 August)
  union('1862-10', '1862-11', LAFOURCHE_OCT_1862), // Georgia Landing (27 October)
  union('1862-12', '1863-03', LOUISIANA_DEC_1862), // Baton Rouge reoccupied (17 December)
  union('1863-04', '1863-04', LOUISIANA_APR_1863), // Banks up the Teche: Irish Bend, Opelousas (20 April)
  union('1863-05', '1863-05', LOUISIANA_MAY_1863), // the siege of Port Hudson (from 22 May)
  union('1863-06', '1863-06', LOUISIANA_JUN_1863), // Taylor takes Brashear City (23 June) and the Lafourche
  union('1863-07', '1863-09', LOUISIANA_JUL_1863), // Port Hudson surrenders (9 July)
  union('1863-10', '1863-12', LOUISIANA_OCT_1863), // the Teche again, New Iberia
  union('1864-01', '1864-02', LOUISIANA_JUL_1863),
  union('1864-03', '1864-04', LOUISIANA_MAR_1864), // the Red River campaign: Alexandria (16 March), Mansfield (8 April)
  union('1864-05', '1865-05', LOUISIANA_JUL_1863), // back at Morganza (May 1864)
  union('1862-07', '1863-06', HELENA), // Curtis reaches Helena (12 July 1862)
  union('1863-02', '1863-03', WEST_BANK_FEB_1863), // Grant's canals opposite Vicksburg
  union('1863-04', '1863-04', WEST_BANK_APR_1863), // down the west bank to Hard Times; across at Bruinsburg (30 April)
  union('1863-05', '1863-06', VICKSBURG_SIEGE), // Champion Hill (16 May), the siege of Vicksburg (from 18 May)
  union('1863-07', '1865-05', MISSISSIPPI_RIVER), // Vicksburg surrenders (4 July), Natchez occupied (13 July)
  union('1865-04', '1865-05', MOBILE_APR_1865), // Mobile, 12 April 1865

  // ── Arkansas and Texas ──
  union('1862-02', '1862-03', ARKANSAS_FEB_1862), // Curtis into Arkansas; Pea Ridge (7–8 March)
  union('1862-05', '1862-06', ARKANSAS_MAY_1862), // Batesville (3 May), then down the White River to Helena
  union('1862-12', '1863-08', ARKANSAS_DEC_1862), // Prairie Grove (7 December), Fayetteville
  union('1863-09', '1865-05', ARKANSAS_SEP_1863), // Little Rock (10 September 1863); Camden expedition (April 1864)
  union('1863-11', '1864-06', BROWNSVILLE), // Banks lands at Brazos Santiago; Brownsville 6 November 1863, retaken 30 July 1864

  // ── Confederate raids and outposts beyond the eleven states, and besieged towns ──
  conf('1861-08', '1861-08', MISSOURI_AUG_1861), // Wilson's Creek (10 August 1861)
  conf('1861-09', '1861-09', MISSOURI_SEP_1861), // Lexington (20 September)
  conf('1861-10', '1861-11', MISSOURI_OCT_1861), // Frémont takes Springfield (25 October)
  conf('1861-12', '1862-01', MISSOURI_AUG_1861), // Price back at Springfield
  conf('1861-08', '1862-04', ARIZONA), // Baylor proclaims the Territory of Arizona at Mesilla (1 August 1861)
  conf('1862-03', '1862-03', RIO_GRANDE_MAR_1862), // Valverde (21 February), Albuquerque and Santa Fe; Glorieta (26–28 March)
  conf('1862-05', '1862-06', MESILLA), // Tucson abandoned (14 May), Mesilla (July 1862)
  conf('1861-09', '1861-12', KENTUCKY_1861), // Polk at Columbus (3 September), Buckner at Bowling Green (18 September)
  conf('1862-01', '1862-01', KENTUCKY_JAN_1862), // Mill Springs (19 January 1862)
  conf('1862-09', '1862-09', KENTUCKY_SEP_1862), // Richmond (30 August), Munfordville (17 September), Frankfort
  conf('1863-05', '1863-06', VICKSBURG),
  conf('1863-05', '1863-06', PORT_HUDSON),
  conf('1863-06', '1863-06', PENNSYLVANIA_JUN_1863), // Chambersburg, Carlisle, York; Gettysburg 1–3 July
  conf('1864-11', '1864-11', HOOD_NOV_1864), // Columbia, Spring Hill, Franklin (30 November 1864)
]

// An outline cut to a state's shape (`within`) needn't also be kept to land: kept to the Natural
// Earth coast, it would leave a sliver of the state along the source's own coastline.
export default FIXES.map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
