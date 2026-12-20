// Fronts in China, 1937–1950, in scripts/history-fixes.mjs format: [name, from, to, action].
//
// The Second Sino-Japanese War (July 1937 – August 1945) and the Chinese Civil War (September 1945
// – May 1950), drawn month by month where the front moved. Mainland China, Manchuria and Inner
// Mongolia only: Hong Kong, Macau, Guangzhouwan, Indochina and Taiwan are left alone.
//
// Applied last, after every other late fix, and self-contained: each war first redraws China as the
// Republic of China for its whole span (erasing the yearly Cliopatria rows and earlier fixes there),
// then draws on top what the other side held, phase by phase. A phase's outline is what was held as
// the month ended. Pieces of the same side may overlap (they merge); where a side lost ground, its
// piece ends.
//
// Sources: the English Wikipedia articles on the war and its campaigns and their maps (Battle of
// Beiping–Tianjin, of Shanghai, of Nanjing, of Taiyuan, of Xuzhou, of Wuhan, of Canton, of Nanchang,
// of South Guangxi, of Zaoyang–Yichang, of South Shanxi, the Zhejiang–Jiangxi campaign, Operation
// Ichi-Go, the West Henan–North Hubei campaign; the Siping, Liaoshen, Huaihai, Pingjin, Yangtze
// River Crossing, Shanghai, Lanzhou, Guangdong, Southwest, Chengdu and Hainan campaigns, the Battle
// of Yan'an), the US Army Center of Military History maps of China 1937–45, and the CIA / Hsü
// atlas-style maps of the civil war fronts (1946, mid-1947, mid-1948, early 1949).
//
// Occupied China is drawn as the Empire of Japan (as the source does; Mengjiang and the Wang Jingwei
// regime aren't separate territories in the data). Manchukuo, Mongolia, Tibet and Xinjiang (the East
// Turkestan Republic, 1944–49) are kept as the source has them; the Soviet occupation of Manchuria
// (September 1945 – April 1946) and the Soviet base at Port Arthur and Dalian too.

const PRC = "People's Republic of China"
const Q = { japan: 'Q188712', roc: 'Q13426199', cpc: 'Q17427', prc: 'Q148' }

// ── Masks ──

// China without Xinjiang west of Gansu (the East Turkestan Republic) and without Taiwan and the
// Pescadores; the line round the Liaodong tip leaves the Soviet base (Port Arthur, Dalian) out.
// Clipped to the Republic of China's shape of 1937 (China proper and Inner Mongolia, without
// Manchukuo) for the war with Japan, and to the People's Republic's of 1950 (Manchuria included,
// Hainan and Tibet not) for the civil war.
const CN_BOX = [
  [88, 17], [112, 17], [115, 20], [117.5, 22.5], [119.3, 24.6], [120.6, 26.8], [123, 29.5], [123.3, 37.2], [121.0, 38.4],
  [121.0, 39.55], [121.5, 39.5], [122.2, 39.45], [123.0, 39.6], [124.5, 39.5], [135, 42], [135, 54], [96, 54], [96, 42.5],
  [93.5, 40.5], [90, 38.5], [88, 37],
]
// The same without Manchuria and Rehe (Manchukuo's border), for the Soviet occupation.
const CN_PROPER = [
  [88, 17], [112, 17], [115, 20], [117.5, 22.5], [119.3, 24.6], [120.6, 26.8], [123, 29.5], [123.3, 37.2], [121.0, 38.4],
  [119.8, 39.95], [118.5, 40.2], [117.3, 40.5], [116.4, 40.9], [116.0, 41.8], [115.4, 42.8], [115.8, 44.5], [115.0, 46.5],
  [114, 49], [96, 49], [96, 42.5], [93.5, 40.5], [90, 38.5], [88, 37],
]

// ── The Second Sino-Japanese War: what Japan held ──

// July 1937: Beiping (29 July) and Tianjin (30 July).
const JP_JUL_1937 = [[115.8, 40.6], [117.6, 40.6], [118.2, 38.8], [117.3, 38.7], [116.0, 39.4]]
// August: the Nankou pass and Zhangjiakou (27 August), Chahar; Hebei to Zhuozhou and Jinghai.
const JP_AUG_1937 = [[113.6, 40.3], [113.6, 42.8], [111.8, 44.0], [114, 46], [116.5, 47.4], [120, 47.4], [120, 40.5], [117.6, 40.4], [118.3, 38.6], [117.0, 38.7], [116.0, 39.3], [115.4, 39.8], [115.0, 40.1]]
// September: Datong (13 September) and northern Shanxi; Baoding and Cangzhou (24 September).
const JP_SEP_1937_SHANXI = [[112.0, 39.4], [111.9, 40.5], [112.4, 41.6], [113.8, 42.8], [114.8, 40.4], [114.5, 39.5], [113.4, 39.1], [112.6, 39.0]]
const JP_SEP_1937_HEBEI = [[114.8, 40.4], [115.1, 39.2], [115.2, 38.6], [116.3, 38.4], [117.0, 38.15], [117.7, 38.1], [118.3, 38.6], [117.6, 40.5]]
// October: Suiyuan (Guisui 14 October, Baotou 17 October); Shanxi to Xinkou; Hebei to Shijiazhuang
// (10 October) and Handan; Dezhou on the Tianjin–Pukou railway.
const JP_OCT_1937_SUIYUAN = [[109.6, 40.3], [109.4, 41.2], [109.8, 42.6], [111, 43.0], [112.4, 44.0], [113.8, 42.8], [113.6, 40.3], [112.0, 40.3], [111.3, 40.0], [110.6, 40.4]]
const JP_OCT_1937_SHANXI = [[111.6, 39.6], [112.2, 38.6], [113.0, 38.5], [114.0, 38.6], [114.6, 39.6], [112.8, 40.0]]
const JP_OCT_1937_HEBEI = [[113.9, 38.6], [114.1, 37.5], [114.2, 36.5], [115.4, 36.4], [116.0, 36.9], [116.8, 37.3], [117.8, 37.7], [118.6, 38.2], [118.3, 38.7], [115.0, 38.8]]
// November: Taiyuan (9 November); Anyang; Shanghai (12 November), then Suzhou, Wuxi, Huzhou, Changzhou.
const JP_NOV_1937_SHANXI = [[111.5, 39.6], [111.6, 37.8], [112.0, 37.3], [112.8, 37.3], [114.3, 37.6], [114.3, 38.6], [112.8, 40.0]]
const JP_NOV_1937_ANYANG = [[114.0, 36.6], [114.2, 35.9], [114.7, 35.8], [115.4, 36.4], [114.2, 36.5]]
// The Wutai and Taihang mountains between the railways (guerrilla country, but behind the front).
const JP_NOV_1937_WEST_HEBEI = [[113.6, 38.3], [113.8, 40.2], [115.3, 40.1], [115.2, 38.5]]
const JP_NOV_1937_SHANGHAI = [[119.3, 30.8], [119.4, 31.3], [119.8, 31.9], [120.4, 32.1], [121.0, 31.9], [122.2, 31.7], [122.2, 30.5], [120.8, 30.5], [120.0, 30.7]]
// December: Nanjing (13 December), Wuhu, Yangzhou, Hangzhou (24 December); Jinan (27 December).
const JP_DEC_1937_NANJING = [[118.2, 30.9], [118.3, 31.5], [118.5, 32.3], [119.0, 32.5], [119.5, 32.6], [120.4, 32.4], [121.0, 31.9], [120.3, 30.0], [119.8, 30.1], [119.4, 30.4], [118.8, 30.8]]
const JP_DEC_1937_JINAN = [[115.3, 36.2], [116.1, 36.1], [117.2, 36.0], [117.8, 36.6], [118.5, 37.4], [118.9, 38.2], [117.6, 38.0], [116.0, 37.0]]
// January 1938: Qingdao (10 January), the Jiaoji railway, Jining.
const JP_JAN_1938 = [[115.6, 35.5], [116.6, 35.3], [117.5, 35.7], [118.4, 35.9], [119.4, 35.9], [120.3, 35.8], [120.8, 36.3], [120.4, 36.9], [119.0, 37.3], [117.6, 36.9], [116.2, 36.3]]
// February: Henan north of the Yellow River (Xinxiang), south-east Shanxi (Changzhi) and Linfen
// (28 February), the Jiaodong peninsula (Yantai), Bengbu.
const JP_FEB_1938_HENAN = [[112.8, 35.2], [113.3, 35.0], [114.0, 35.0], [114.7, 35.0], [115.4, 35.6], [115.4, 36.4], [114.0, 36.6], [113.6, 35.8]]
const JP_FEB_1938_SHANXI = [[111.0, 36.0], [111.3, 37.3], [111.6, 37.9], [112.8, 37.3], [113.9, 37.7], [113.7, 36.4], [112.5, 35.9], [111.6, 35.8]]
const JP_FEB_1938_TAIHANG = [[113.3, 35.4], [113.4, 37.8], [114.2, 37.8], [114.3, 36.5], [114.0, 35.5]]
const JP_FEB_1938_JINCHENG = [[111.6, 35.3], [111.6, 36.0], [112.5, 36.1], [113.7, 36.4], [113.6, 35.5], [113.3, 35.0], [112.8, 35.2]]
const JP_FEB_1938_JIAODONG = [[118.5, 37.4], [119.0, 36.0], [120.0, 35.6], [121.0, 36.2], [122.8, 37.0], [122.6, 37.6], [120.5, 38.0]]
const JP_FEB_1938_BENGBU = [[117.3, 32.0], [117.3, 32.95], [118.2, 33.0], [119.2, 32.8], [119.5, 32.6], [118.5, 32.2], [118.2, 31.8]]
// March: Nantong, north of the Yangtze mouth (17 March); the Yuncheng basin of southern Shanxi
// (the Zhongtiao mountains held out until 1941); Tengxian.
const JP_MAR_1938_NANTONG = [[120.3, 32.0], [120.4, 32.6], [121.0, 32.7], [121.6, 32.4], [122.0, 31.7], [121.0, 31.9]]
const JP_MAR_1938_YUNCHENG = [[110.3, 35.0], [110.5, 35.8], [111.0, 36.3], [111.6, 36.0], [111.6, 35.5], [111.2, 35.1], [110.6, 34.9]]
const JP_MAR_1938_TENGXIAN = [[116.2, 35.4], [116.9, 34.95], [117.5, 35.0], [117.8, 35.6], [116.8, 35.6]]
// May: Xuzhou (19 May), Hefei, Shangqiu, Linyi; the Tianjin–Pukou railway joined up.
const JP_MAY_1938 = [
  [115.0, 35.0], [115.5, 34.2], [116.3, 33.6], [116.8, 33.0], [116.9, 32.1], [117.1, 31.6], [117.6, 31.5], [118.3, 31.8], [119.3, 32.5],
  [120.3, 32.4], [120.9, 32.1], [119.8, 32.8], [119.2, 33.6], [119.0, 34.4], [118.9, 35.2], [118.6, 35.8], [118.0, 35.9], [116.6, 35.4], [115.6, 35.6],
]
// June: Kaifeng (6 June), stopped by the Yellow River flood; Anqing (12 June).
const JP_JUN_1938_KAIFENG = [[114.0, 34.9], [114.4, 34.4], [115.0, 34.2], [115.5, 34.2], [115.0, 35.0]]
const JP_JUN_1938_ANQING = [[116.8, 30.3], [116.7, 30.8], [117.1, 31.6], [117.6, 31.4], [118.0, 30.8], [117.4, 30.6]]
// July: Jiujiang (26 July). August: Huangmei, Ruichang, Lu'an. September: Guangji, Tianjiazhen,
// Gushi and Shangcheng north of the Dabie mountains.
const JP_JUL_1938 = [[115.7, 29.6], [115.9, 29.8], [116.4, 30.2], [116.8, 30.5], [117.3, 30.6], [117.6, 30.2], [116.6, 29.8], [116.2, 29.5]]
const JP_AUG_1938 = [[115.3, 29.5], [115.4, 30.0], [116.2, 30.3], [116.8, 30.6], [116.4, 31.4], [115.9, 32.0], [117.0, 32.1], [117.0, 31.0], [116.6, 30.3], [115.8, 29.5]]
const JP_SEP_1938 = [[114.9, 29.7], [115.1, 30.0], [115.4, 30.5], [115.4, 31.4], [115.0, 32.2], [116.0, 32.4], [116.0, 31.5], [115.8, 30.4], [115.4, 29.8]]
// October: Wuhan (25–27 October) and Xinyang; De'an in Jiangxi; Guangzhou (21 October).
const JP_OCT_1938_WUHAN = [[113.4, 30.3], [113.6, 31.0], [113.7, 31.6], [114.0, 32.2], [114.4, 32.4], [115.0, 32.3], [115.4, 31.4], [115.4, 30.4], [115.0, 29.8], [114.5, 29.8], [114.0, 29.9]]
const JP_OCT_1938_DEAN = [[115.2, 29.0], [115.5, 29.8], [116.3, 29.9], [116.3, 29.2], [115.8, 29.0]]
const JP_OCT_1938_CANTON = [[112.6, 22.5], [112.8, 23.6], [113.4, 23.9], [114.1, 23.5], [114.6, 23.1], [114.6, 22.6], [114.0, 22.5], [113.6, 22.1], [113.1, 22.2]]
// November: Yueyang (11 November).
const JP_NOV_1938 = [[113.0, 29.3], [113.1, 29.6], [113.4, 30.3], [114.0, 29.9], [114.3, 29.5], [113.6, 29.2]]
// Amoy (May 1938), Hainan (February 1939), Haizhou and the north Jiangsu coast (March 1939),
// Nanchang (27 March 1939), Shantou and Chaozhou (June 1939).
const JP_AMOY = [[117.9, 24.35], [118.3, 24.35], [118.3, 24.65], [117.9, 24.65]]
const JP_HAINAN = [[108.4, 17.9], [111.3, 17.9], [111.3, 20.3], [108.4, 20.3]]
const JP_SUBEI = [[118.9, 35.2], [119.5, 35.2], [119.7, 34.9], [120.6, 34.6], [121.6, 33.6], [121.4, 32.6], [119.8, 32.8], [119.2, 33.6], [119.0, 34.4]]
const JP_NANCHANG = [[115.3, 28.4], [115.5, 29.0], [116.3, 29.2], [116.4, 28.6], [116.0, 28.3], [115.6, 28.3]]
const JP_SHANTOU = [[116.3, 23.2], [116.4, 23.8], [116.9, 23.7], [117.0, 23.3], [116.6, 23.1]]
// Nanning and the coast at Qinzhou: 24 November 1939 until the Japanese left Guangxi (30 October 1940).
const JP_NANNING_1939 = [[107.9, 21.5], [107.8, 22.6], [108.1, 23.2], [108.6, 23.6], [109.0, 23.3], [109.2, 22.4], [109.0, 21.6], [108.4, 21.5]]
// Yichang (12 June 1940), with Jingmen, Shashi and Zaoyang.
const JP_YICHANG_1940 = [[111.1, 30.5], [111.2, 30.9], [112.0, 31.3], [112.7, 31.8], [113.5, 32.0], [113.6, 31.0], [113.4, 30.3], [112.6, 30.2], [112.0, 30.3]]
// Ningbo and Shaoxing (April 1941); Fuzhou (April – September 1941, October 1944 – May 1945);
// the Zhongtiao mountains (Battle of South Shanxi, May 1941).
const JP_NINGBO_1941 = [[120.2, 29.8], [120.3, 30.3], [121.2, 30.4], [122.2, 30.2], [122.0, 29.6], [121.2, 29.6]]
const JP_FUZHOU = [[119.1, 25.8], [119.1, 26.3], [119.7, 26.4], [119.9, 25.8], [119.5, 25.6]]
const JP_ZHONGTIAO_1941 = [[110.2, 34.6], [110.4, 35.2], [111.2, 35.3], [112.0, 35.4], [112.8, 35.3], [112.6, 34.85], [111.5, 34.75], [110.6, 34.55]]
// The Zhejiang–Jiangxi campaign (June – August 1942): the railway from Hangzhou to Nanchang, given
// up in August–September except round Jinhua.
const JP_ZHEGAN_1942 = [[115.8, 27.9], [116.2, 28.8], [117.5, 28.8], [118.6, 29.4], [119.6, 30.0], [120.6, 29.7], [120.4, 29.0], [119.4, 28.5], [118.4, 28.3], [117.3, 28.1], [116.4, 27.8]]
const JP_JINHUA_1942 = [[119.5, 29.1], [119.4, 29.4], [119.8, 30.0], [120.6, 29.7], [120.3, 29.1], [119.9, 28.9]]
// South of the Yangtze between Shashi and Yueyang (West Hubei, February – March 1943).
const JP_HUARONG_1943 = [[111.8, 29.7], [112.3, 30.3], [113.0, 30.0], [113.2, 29.4], [112.6, 29.3]]
// Operation Ichi-Go. Henan: Zhengzhou (20 April 1944), then Xuchang, the Beiping–Hankou railway
// and Luoyang (25 May).
const JP_APR_1944 = [[113.0, 34.8], [113.5, 35.0], [114.4, 34.4], [114.2, 33.9], [113.8, 33.8], [113.3, 34.2]]
const JP_MAY_1944 = [[110.6, 34.4], [111.0, 34.8], [112.2, 34.9], [113.0, 35.0], [114.2, 34.9], [115.0, 34.2], [114.9, 33.0], [114.7, 32.3], [114.0, 32.1], [113.6, 32.4], [113.4, 33.2], [112.6, 33.8], [111.6, 34.1]]
// Hunan: Changsha (18 June), Hengyang (8 August), Lingling (September).
const JP_JUN_1944 = [[112.0, 27.9], [112.3, 28.9], [113.0, 29.4], [113.6, 29.2], [114.0, 28.3], [113.6, 27.4], [112.9, 26.95], [112.5, 27.1]]
const JP_AUG_1944 = [[112.0, 27.2], [112.3, 27.5], [113.5, 27.4], [113.2, 26.6], [112.7, 26.6], [112.2, 26.8]]
const JP_SEP_1944 = [[111.3, 25.9], [111.6, 26.7], [112.0, 27.2], [112.8, 26.8], [112.6, 26.0], [111.8, 25.7]]
// From Guangzhou up the West River to Wuzhou (September 1944); Wenzhou (September 1944 – June 1945).
const JP_WEST_RIVER_1944 = [[111.0, 23.3], [111.3, 23.8], [112.0, 23.6], [112.8, 23.6], [112.8, 22.8], [112.0, 22.9], [111.3, 23.1]]
const JP_WENZHOU = [[120.4, 27.8], [120.5, 28.2], [121.0, 28.2], [121.0, 27.8]]
// Guangxi: Guilin and Liuzhou (10–11 November), Nanning (24 November); through to Indochina
// (December). Given back from the south in 1945: Nanning (26 May), Liuzhou (30 June), Guilin (27 July).
const JP_GUANGXI_NORTH = [[109.3, 24.8], [109.9, 25.8], [110.5, 26.0], [111.3, 25.9], [111.8, 25.7], [111.3, 24.8]]
const JP_GUANGXI_MID = [[108.2, 23.6], [108.6, 24.6], [109.3, 24.9], [111.3, 24.9], [111.3, 23.8], [110.5, 23.3], [109.0, 23.3]]
const JP_GUANGXI_SOUTH = [[108.0, 21.6], [107.3, 22.4], [107.6, 23.2], [108.2, 23.7], [109.0, 23.4], [110.5, 23.4], [109.6, 22.4], [109.0, 21.6]]
const JP_LONGZHOU_1944 = [[106.6, 21.9], [106.7, 22.4], [107.5, 22.9], [108.0, 22.6], [108.0, 21.6], [107.3, 21.6]]
// The Canton–Hankou railway (Shaoguan, Chenzhou, January 1945) and the airfields of southern
// Jiangxi (Ganzhou, February 1945), held until the summer.
const JP_YUEHAN_1945 = [[112.6, 25.9], [112.8, 26.6], [113.4, 26.6], [113.8, 25.4], [113.9, 24.5], [113.7, 23.7], [113.0, 23.7], [112.9, 24.8]]
const JP_GANZHOU_1945 = [[114.2, 24.7], [114.3, 26.2], [114.9, 26.5], [115.2, 25.8], [115.1, 24.8]]
// West Henan – North Hubei: Nanyang and the Laohekou airfield (March – April 1945).
const JP_LAOHEKOU_1945 = [[111.4, 32.3], [111.5, 33.1], [112.0, 33.6], [112.6, 33.8], [113.4, 33.2], [113.6, 32.4], [112.8, 32.0], [112.2, 32.1]]

const JP = (from, to, draw) => ['Empire of Japan', from, to, { draw, within: ['Republic of China', 1937], as: 'Empire of Japan', wikidata: Q.japan, member: '' }]

const JAPAN_WAR = [
  // China as it stood before the Marco Polo Bridge incident (7 July 1937), for the whole war.
  ['Republic of China', '1937-07', '1945-08', { draw: CN_BOX, within: ['Republic of China', 1937], wikidata: Q.roc, member: '' }],
  // 1937–38: the North China plain, Shanghai and Nanjing, Xuzhou, Wuhan and Guangzhou.
  JP('1937-07', '1945-08', JP_JUL_1937),
  JP('1937-08', '1945-08', JP_AUG_1937),
  JP('1937-09', '1945-08', JP_SEP_1937_SHANXI),
  JP('1937-09', '1945-08', JP_SEP_1937_HEBEI),
  JP('1937-10', '1945-08', JP_OCT_1937_SUIYUAN),
  JP('1937-10', '1945-08', JP_OCT_1937_SHANXI),
  JP('1937-10', '1945-08', JP_OCT_1937_HEBEI),
  JP('1937-11', '1945-08', JP_NOV_1937_SHANXI),
  JP('1937-11', '1945-08', JP_NOV_1937_ANYANG),
  JP('1937-11', '1945-08', JP_NOV_1937_WEST_HEBEI),
  JP('1937-11', '1945-08', JP_NOV_1937_SHANGHAI),
  JP('1937-12', '1945-08', JP_DEC_1937_NANJING),
  JP('1937-12', '1945-08', JP_DEC_1937_JINAN),
  JP('1938-01', '1945-08', JP_JAN_1938),
  JP('1938-02', '1945-08', JP_FEB_1938_HENAN),
  JP('1938-02', '1945-08', JP_FEB_1938_SHANXI),
  JP('1938-02', '1945-08', JP_FEB_1938_TAIHANG),
  JP('1938-02', '1945-08', JP_FEB_1938_JINCHENG),
  JP('1938-02', '1945-08', JP_FEB_1938_JIAODONG),
  JP('1938-02', '1945-08', JP_FEB_1938_BENGBU),
  JP('1938-03', '1945-08', JP_MAR_1938_NANTONG),
  JP('1938-03', '1945-08', JP_MAR_1938_YUNCHENG),
  JP('1938-03', '1945-08', JP_MAR_1938_TENGXIAN),
  JP('1938-05', '1945-08', JP_MAY_1938),
  JP('1938-05', '1945-08', JP_AMOY), // Amoy, 10–13 May 1938
  JP('1938-06', '1945-08', JP_JUN_1938_KAIFENG),
  JP('1938-06', '1945-08', JP_JUN_1938_ANQING),
  JP('1938-07', '1945-08', JP_JUL_1938),
  JP('1938-08', '1945-08', JP_AUG_1938),
  JP('1938-09', '1945-08', JP_SEP_1938),
  JP('1938-10', '1945-08', JP_OCT_1938_WUHAN),
  JP('1938-10', '1945-08', JP_OCT_1938_DEAN),
  JP('1938-10', '1945-08', JP_OCT_1938_CANTON),
  JP('1938-11', '1945-08', JP_NOV_1938),
  // 1939–43: the stalemate. Hainan (10 February 1939), north Jiangsu, Nanchang, Shantou; Nanning for
  // a year; Yichang; the Zhejiang coast and the Zhongtiao mountains; the Zhejiang–Jiangxi campaign.
  JP('1939-02', '1945-08', JP_HAINAN),
  JP('1939-03', '1945-08', JP_SUBEI),
  JP('1939-03', '1945-08', JP_NANCHANG),
  JP('1939-06', '1945-08', JP_SHANTOU),
  JP('1939-11', '1940-10', JP_NANNING_1939),
  JP('1940-06', '1945-08', JP_YICHANG_1940),
  JP('1941-04', '1945-08', JP_NINGBO_1941),
  JP('1941-04', '1941-08', JP_FUZHOU), // left 3 September 1941
  JP('1941-05', '1945-08', JP_ZHONGTIAO_1941),
  JP('1942-06', '1942-08', JP_ZHEGAN_1942),
  JP('1942-09', '1945-08', JP_JINHUA_1942),
  JP('1943-03', '1945-08', JP_HUARONG_1943),
  // 1944: Operation Ichi-Go.
  JP('1944-04', '1945-08', JP_APR_1944),
  JP('1944-05', '1945-08', JP_MAY_1944),
  JP('1944-06', '1945-08', JP_JUN_1944),
  JP('1944-08', '1945-08', JP_AUG_1944),
  JP('1944-09', '1945-08', JP_SEP_1944),
  JP('1944-09', '1945-06', JP_WEST_RIVER_1944),
  JP('1944-09', '1945-05', JP_WENZHOU),
  JP('1944-10', '1945-04', JP_FUZHOU), // 4 October 1944 – 18 May 1945
  JP('1944-11', '1945-06', JP_GUANGXI_NORTH), // Guilin retaken 27 July 1945
  JP('1944-11', '1945-05', JP_GUANGXI_MID), // Liuzhou retaken 30 June 1945
  JP('1944-11', '1945-04', JP_GUANGXI_SOUTH), // Nanning retaken 26 May 1945
  JP('1944-12', '1945-04', JP_LONGZHOU_1944),
  // 1945: the Canton–Hankou railway, Ganzhou, Laohekou; then the withdrawals, and the surrender.
  JP('1945-01', '1945-07', JP_YUEHAN_1945),
  JP('1945-02', '1945-07', JP_GANZHOU_1945),
  JP('1945-04', '1945-08', JP_LAOHEKOU_1945),
]

// ── The Chinese Civil War ──

// What the Communists held. After Japan's surrender (September 1945): the Shaan-Gan-Ning border
// region round Yan'an; Jin-Sui (north-west Shanxi); Chahar with Zhangjiakou (lost 11 October 1946);
// Jin-Cha-Ji (the Wutai and western Hebei hills); Jin-Ji-Lu-Yu (south-east Shanxi after the
// Shangdang campaign, southern Hebei, northern Henan); most of Shandong away from Jinan, Qingdao and
// the railways; northern Jiangsu (Huaiyin, lost September 1946); the Central Plains base north of
// Wuhan (broken out of in late June 1946).
const CPC_SGN = [[106.8, 35.3], [106.6, 36.6], [107.2, 37.6], [107.8, 38.4], [108.8, 39.1], [110.2, 39.6], [111.3, 39.4], [111.2, 38.0], [110.5, 36.6], [110.3, 35.6], [109.3, 35.6], [108.5, 35.3], [107.6, 35.0]]
// The same while Hu Zongnan held Yan'an and the road to Xi'an (19 March 1947 – 22 April 1948).
const CPC_SGN_1947 = [[106.8, 35.3], [106.6, 36.6], [107.2, 37.6], [107.8, 38.4], [108.8, 39.1], [110.2, 39.6], [111.3, 39.4], [111.2, 38.0], [110.5, 36.6], [110.3, 35.6], [110.0, 35.6], [109.9, 37.2], [109.2, 37.2], [108.9, 35.6], [108.5, 35.3], [107.6, 35.0]]
const CPC_JINSUI = [[110.6, 36.2], [111.2, 38.0], [111.3, 39.4], [111.8, 40.1], [112.5, 40.4], [112.8, 39.6], [112.2, 38.6], [111.7, 37.4], [111.3, 36.4]]
const CPC_CHAHAR = [[112.5, 40.6], [113.0, 41.8], [114.0, 42.6], [115.8, 42.5], [116.0, 41.3], [115.9, 40.5], [115.4, 40.2], [114.2, 40.1], [113.6, 40.4]]
const CPC_JCJ = [[112.8, 38.2], [113.0, 39.2], [113.8, 39.6], [114.6, 40.1], [115.4, 40.0], [115.6, 39.3], [115.0, 38.6], [114.3, 38.1], [113.6, 37.6], [113.0, 37.6]]
const CPC_JJLY = [[112.0, 35.3], [112.4, 36.6], [112.9, 37.4], [113.6, 37.6], [114.3, 38.1], [115.0, 38.6], [116.2, 38.2], [116.6, 37.4], [116.4, 36.4], [115.8, 35.4], [115.0, 34.9], [114.3, 35.2], [113.4, 35.1]]
const CPC_SHANDONG_1945 = [
  [116.2, 35.6], [116.4, 36.4], [117.3, 36.4], [117.4, 36.9], [117.0, 37.6], [117.8, 38.1], [118.9, 37.9], [119.3, 37.2], [120.0, 37.5], [121.2, 37.6],
  [122.7, 37.4], [121.6, 36.8], [120.8, 36.5], [120.4, 36.5], [120.0, 36.2], [119.6, 35.6], [119.3, 34.9], [118.4, 34.5], [117.6, 34.6], [117.0, 35.1],
]
// Shandong without Linyi and the south (February 1947); without Jiaodong too (Yantai, 1 October 1947);
// with Weixian and Yanzhou back (April – July 1948); with Jinan (24 September 1948).
const CPC_SHANDONG_1947 = [
  [116.2, 35.6], [116.4, 36.4], [117.3, 36.4], [117.4, 36.9], [117.0, 37.6], [117.8, 38.1], [118.9, 37.9], [119.3, 37.2], [120.0, 37.5], [121.2, 37.6],
  [122.7, 37.4], [121.6, 36.8], [120.8, 36.5], [120.4, 36.5], [120.0, 36.2], [119.6, 35.6], [118.9, 35.6], [118.3, 35.9], [117.6, 35.6], [117.0, 35.5],
]
const CPC_SHANDONG_OCT_1947 = [[116.2, 35.6], [116.4, 36.4], [117.3, 36.4], [117.4, 36.9], [117.0, 37.6], [117.8, 38.1], [118.9, 37.9], [119.0, 37.0], [118.8, 36.2], [118.3, 35.9], [117.6, 35.6], [117.0, 35.5]]
const CPC_SHANDONG_1948 = [
  [115.6, 35.2], [116.4, 36.4], [116.8, 36.3], [117.3, 36.9], [117.0, 37.6], [117.8, 38.1], [118.9, 37.9], [119.3, 37.2], [120.5, 37.0], [120.9, 36.6],
  [120.2, 36.5], [119.6, 35.6], [119.3, 34.9], [118.4, 34.5], [117.4, 34.7], [116.6, 35.0],
]
const CPC_SHANDONG_SEP_1948 = [
  [115.4, 35.2], [115.8, 36.2], [116.4, 37.4], [116.6, 38.0], [117.0, 37.6], [117.8, 38.1], [118.9, 37.9], [119.3, 37.2], [120.5, 37.0], [120.9, 36.6], [120.2, 36.5], [119.6, 35.6],
  [119.3, 34.9], [118.4, 34.5], [117.4, 34.7], [116.6, 35.0],
]
const CPC_SUWAN = [[118.4, 34.5], [119.3, 34.9], [119.6, 34.6], [120.3, 34.3], [120.9, 33.5], [121.0, 32.6], [120.3, 32.6], [119.6, 32.7], [118.8, 33.0], [118.2, 33.5], [117.6, 34.2]]
const CPC_SUBEI_COAST = [[119.6, 34.6], [120.3, 34.3], [120.9, 33.5], [121.0, 32.7], [120.3, 32.7], [119.9, 33.2], [119.6, 33.9]]
const CPC_ZHONGYUAN = [[113.3, 31.6], [113.6, 32.2], [114.5, 32.1], [115.0, 31.6], [114.6, 31.0], [113.8, 31.1]]
// 1947–48: Liu Bocheng and Deng Xiaoping in the Dabie mountains (August 1947 – early 1948);
// Shijiazhuang (12 November 1947); Yuncheng (December 1947); western Henan with Luoyang (April 1948);
// Linfen (17 May 1948); central Shanxi to the gates of Taiyuan (July 1948); Zhengzhou and Kaifeng
// (22–24 October 1948).
const CPC_DABIE = [[114.6, 31.0], [115.0, 31.8], [116.0, 31.9], [116.6, 31.2], [116.0, 30.6], [115.2, 30.6]]
const CPC_SHIJIAZHUANG = [[114.2, 37.6], [114.2, 38.4], [115.0, 38.6], [115.0, 37.6]]
const CPC_YUNCHENG = [[110.3, 34.7], [110.5, 35.8], [111.0, 36.0], [111.6, 35.8], [111.8, 35.3], [111.2, 34.8]]
const CPC_WEST_HENAN = [[110.6, 33.5], [110.6, 34.4], [111.5, 34.8], [112.8, 34.8], [113.4, 34.3], [113.6, 33.6], [113.0, 32.8], [112.2, 32.6], [111.2, 32.8]]
const CPC_LINFEN = [[110.6, 35.8], [111.0, 36.6], [111.8, 36.8], [112.0, 36.3], [111.6, 35.7]]
const CPC_JINZHONG = [[111.3, 36.6], [111.5, 37.7], [112.2, 37.6], [112.9, 37.4], [112.6, 36.6], [112.0, 36.3]]
// The plain between the railways: eastern Hebei and the Bohai coast (from mid-1947), eastern Henan
// and northern Anhui after the Kaifeng–Suixian campaign (July 1948).
const CPC_HEBEI_EAST = [[116.2, 38.2], [116.6, 38.8], [117.3, 38.6], [117.9, 38.3], [118.1, 37.8], [117.0, 37.6], [116.6, 37.4]]
const CPC_YUWANSU = [[113.6, 33.6], [114.6, 34.4], [115.3, 34.3], [116.0, 34.6], [116.6, 35.0], [117.4, 34.7], [116.8, 34.0], [117.6, 33.9], [116.9, 33.4], [116.3, 33.0], [115.4, 32.6], [114.3, 32.4], [113.6, 32.4]]
const CPC_ZHENGZHOU = [[113.4, 34.3], [112.8, 34.8], [113.0, 35.0], [114.7, 35.0], [115.0, 34.3], [114.0, 34.0]]
// Manchuria, Rehe and eastern Inner Mongolia, north of the Great Wall (without the Soviet base at
// Port Arthur and Dalian): the Communists' from the Soviet withdrawal (April–May 1946), less what
// the Nationalists held, drawn over it below.
const CPC_MANCHURIA = [
  [113.0, 42.3], [115.0, 41.6], [116.0, 41.3], [116.5, 40.8], [117.3, 40.5], [118.5, 40.2], [119.8, 39.95], [120.8, 40.3], [121.0, 39.55], [121.5, 39.5],
  [122.2, 39.45], [123.0, 39.6], [124.5, 39.5], [135, 42], [135, 54], [113, 54],
]
// North China after Liaoshen, as each month ended: November 1948 (Huaihai under way: the Huai river
// reached); January 1949 (Huaihai and Pingjin won: the north bank of the Yangtze); April (the
// Yangtze crossed, Nanjing taken 23 April); May–June (Shanghai, Hangzhou, Wuhan, Nanchang, Xi'an);
// July (Baoji, Yichang, Changde, Ji'an); August (Changsha, Lanzhou, Ganzhou, Fuzhou); September (the
// north-west: Xining, Yinchuan, Suiyuan, the Hexi corridor).
const NORTH_1948 = [[118.0, 46.0], [116.0, 46.0], [113.0, 45.0], [112.5, 42.0], [111.5, 40.5], [110.5, 40.0], [109.0, 39.5], [108.0, 38.6], [107.3, 37.6], [106.8, 36.5], [106.9, 35.0]]
const NORTH_COAST = [[122.8, 37.4], [122.0, 37.5], [120.0, 39.0], [119.6, 40.0], [119.0, 40.5], [118.0, 41.0]]
const CPC_NOV_1948 = [
  ...NORTH_1948, [108.0, 35.2], [109.5, 35.3], [110.3, 35.0], [110.9, 34.2], [110.8, 33.0], [111.5, 32.3], [112.6, 31.9], [113.6, 32.1], [114.3, 32.4],
  [115.4, 32.6], [116.3, 33.0], [116.9, 33.4], [117.6, 33.9], [118.3, 33.5], [119.3, 33.0], [120.3, 32.6], [120.9, 32.8], [120.5, 33.5], [119.5, 34.8],
  [121.0, 36.0], ...NORTH_COAST,
]
const CPC_JAN_1949 = [
  ...NORTH_1948, [108.0, 35.2], [109.5, 35.3], [110.3, 35.0], [110.9, 34.2], [110.8, 33.0], [111.0, 32.6], [112.2, 31.8], [113.0, 31.5], [113.8, 31.3],
  [114.6, 31.2], [115.2, 30.6], [115.8, 30.0], [116.1, 29.85], [117.0, 30.55], [117.8, 31.0], [118.35, 31.45], [118.6, 32.1], [119.0, 32.25],
  [119.45, 32.27], [120.0, 32.0], [120.3, 32.0], [120.9, 32.05], [121.4, 31.75], [121.9, 31.8], [121.0, 32.6], [120.5, 33.5], [119.5, 34.8],
  [121.0, 36.0], ...NORTH_COAST,
]
const CPC_APR_1949 = [
  ...NORTH_1948, [108.0, 35.2], [109.5, 35.3], [110.3, 35.0], [110.9, 34.2], [110.8, 33.0], [111.0, 32.6], [112.2, 31.8], [113.0, 31.5], [113.8, 31.3],
  [114.6, 31.2], [115.2, 30.6], [115.8, 30.0], [116.1, 29.85], [116.6, 29.9], [117.2, 29.2], [118.2, 29.7], [119.2, 30.4], [119.9, 30.8], [120.5, 31.1],
  [120.9, 31.45], [121.2, 31.7], [121.9, 31.8], [121.0, 32.6], [120.5, 33.5], [119.5, 34.8], [121.0, 36.0], ...NORTH_COAST,
]
const CPC_MAY_1949 = [
  ...NORTH_1948, [107.6, 35.0], [108.2, 34.6], [108.4, 34.0], [109.5, 33.4], [110.5, 32.8], [111.0, 32.6], [111.5, 31.6], [112.6, 30.9], [113.4, 30.0],
  [114.0, 29.4], [114.6, 29.0], [115.3, 28.3], [116.3, 28.0], [117.0, 27.8], [118.0, 28.0], [118.8, 28.3], [119.6, 28.0], [120.4, 27.6], [120.9, 27.8],
  [121.5, 28.6], [121.9, 29.6], [122.0, 30.8], [122.0, 31.8], [121.0, 32.6], [120.5, 33.5], [119.5, 34.8], [121.0, 36.0], ...NORTH_COAST,
]
const CPC_JUL_1949 = [
  ...NORTH_1948, [106.6, 34.4], [107.2, 34.0], [109.0, 33.3], [110.5, 32.4], [110.8, 31.2], [111.3, 30.2], [111.6, 28.8], [112.6, 28.7], [113.4, 28.6],
  [114.4, 27.8], [115.3, 27.0], [116.3, 27.3], [117.0, 27.4], [118.0, 27.6], [119.0, 27.4], [120.0, 27.0], [120.6, 26.9], [120.9, 27.8], [121.5, 28.6],
  [121.9, 29.6], [122.0, 30.8], [122.0, 31.8], [121.0, 32.6], [120.5, 33.5], [119.5, 34.8], [121.0, 36.0], ...NORTH_COAST,
]
const SOUTH_AUG_1949 = [
  [107.0, 33.8], [109.0, 33.3], [110.5, 32.4], [110.8, 31.2], [111.3, 30.2], [111.0, 29.0], [111.5, 28.0], [112.3, 27.6], [113.3, 27.3], [114.0, 26.5],
  [114.2, 25.0], [115.0, 24.6], [116.0, 25.0],
]
const CPC_AUG_1949 = [
  ...NORTH_1948.slice(0, 9), [106.8, 36.8], [106.0, 36.6], [105.0, 36.6], [104.2, 37.0], [103.3, 36.6], [102.8, 35.6], [103.4, 35.0], [104.5, 34.6],
  [105.5, 34.2], ...SOUTH_AUG_1949, [116.6, 25.5], [117.5, 25.6], [118.6, 25.1], [119.6, 25.2], [120.5, 25.5], [121.5, 28.6], [121.9, 29.6],
  [122.0, 30.8], [122.0, 31.8], [121.0, 32.6], [120.5, 33.5], [119.5, 34.8], [121.0, 36.0], ...NORTH_COAST,
]
const CPC_SEP_1949 = [
  [118.0, 46.0], [116.0, 46.0], [112.0, 45.0], [106, 43.5], [97, 43.0], [96, 42.5], [93.5, 40.5], [90, 38.5], [88, 37], [88, 35.5],
  [96, 34.2], [99, 33.2], [101.5, 33.8], [103, 33.6], [104.5, 33.2], [105.5, 33.4], [106.8, 33.2], [108.5, 32.9], [110, 32.2], ...SOUTH_AUG_1949.slice(3),
  [116.6, 24.6], [117.4, 24.5], [118.8, 24.7], [119.3, 24.8], [120.5, 25.5], [121.5, 28.6], [121.9, 29.6], [122.0, 30.8], [122.0, 31.8], [121.0, 32.6],
  [120.5, 33.5], [119.5, 34.8], [121.0, 36.0], ...NORTH_COAST,
]

// What the Nationalists held in Manchuria and Rehe: south of the Songhua after the Siping
// campaign (May 1946; Andong and Tonghua from October 1946, but not the Linjiang corner); the
// railways after the Communists' summer offensive (June 1947); Shenyang and the Liaoxi corridor
// once Anshan, Liaoyang and Yingkou fell (February 1948); after Siping and Jilin (March 1948)
// Changchun under siege, Shenyang and Liaoxi; after Jinzhou (15 October) and Changchun (19 October)
// only Shenyang and Huludao, until Liaoshen ended on 2 November 1948. Chengde, 29 August 1946 –
// November 1948.
const ROC_MANCHURIA_1946 = [
  [118.6, 40.0], [118.7, 41.0], [119.5, 42.5], [120.0, 44.5], [122.5, 44.7], [124.0, 45.0], [125.6, 44.7], [126.6, 44.5], [127.5, 44.0], [128.0, 43.2],
  [127.0, 42.7], [125.5, 42.6], [124.5, 41.9], [123.5, 41.2], [122.7, 40.5], [123.6, 39.8], [122.2, 39.45], [121.5, 39.5], [121.0, 39.55], [120.5, 40.0], [119.8, 39.9],
]
const ROC_ANDONG_1946 = [[122.7, 40.5], [123.5, 41.2], [124.5, 41.9], [125.5, 42.6], [127.0, 42.7], [126.6, 42.2], [126.3, 41.3], [127.2, 41.4], [126.0, 40.9], [124.4, 39.8], [123.6, 39.8]]
const ROC_RAILWAYS_1947 = [
  [118.6, 40.0], [119.6, 41.2], [120.6, 41.8], [121.7, 42.1], [123.0, 42.6], [123.8, 43.4], [124.9, 44.2], [125.6, 44.2], [126.8, 44.0], [126.9, 43.6],
  [125.6, 43.5], [124.6, 43.0], [124.2, 42.2], [124.2, 41.2], [123.2, 40.5], [122.8, 40.0], [122.2, 40.3], [121.3, 40.8], [120.5, 40.3], [119.8, 39.9],
]
const ROC_RAILWAYS_FEB_1948 = [
  [118.6, 40.0], [119.6, 41.2], [120.6, 41.8], [121.7, 42.1], [123.0, 42.6], [123.8, 43.4], [124.9, 44.2], [125.6, 44.2], [126.8, 44.0], [126.9, 43.6],
  [125.6, 43.5], [124.6, 43.0], [124.2, 42.2], [124.2, 41.6], [123.2, 41.5], [122.4, 41.4], [121.6, 41.0], [121.3, 40.8], [120.5, 40.3], [119.8, 39.9],
]
const ROC_LIAOXI_1948 = [[118.6, 40.0], [119.4, 40.6], [120.3, 41.4], [121.2, 41.7], [121.6, 41.3], [121.4, 40.8], [120.5, 40.2], [119.8, 39.9]]
const ROC_SHENYANG_1948 = [[122.7, 41.9], [123.1, 42.4], [123.9, 42.4], [124.2, 41.9], [123.9, 41.4], [123.3, 41.4]]
const ROC_CHANGCHUN_1948 = [[125.05, 43.75], [125.05, 44.05], [125.55, 44.05], [125.55, 43.75]]
const ROC_HULUDAO_1948 = [[119.6, 40.0], [120.2, 40.6], [120.9, 40.9], [121.0, 40.6], [120.4, 40.1], [119.8, 39.9]]
const ROC_CHENGDE = [[116.8, 40.3], [117.0, 41.6], [118.0, 41.7], [118.7, 41.0], [118.6, 40.0], [117.5, 40.1]]
// Nationalist pockets in the north, 1948–49: Xuzhou (abandoned 1 December 1948) and Du Yuming's
// army at Chenguanzhuang (destroyed 10 January 1949); Beiping, Tianjin and Zhangjiakou (Zhangjiakou
// fell 24 December, Tianjin 15 January, Beiping 31 January 1949); Taiyuan (24 April 1949) and
// Datong (29 April); Anyang (6 May); Anqing (22 April); Qingdao (2 June); Suiyuan under Fu Zuoyi's
// men (Hohhot, Baotou and the Ordos, until 19 September 1949).
const ROC_XUZHOU = [[116.8, 34.0], [116.9, 34.5], [117.6, 34.5], [117.6, 34.0]]
const ROC_CHENGUANZHUANG = [[116.4, 33.9], [116.4, 34.3], [116.9, 34.3], [116.9, 33.9]]
const ROC_PINGJIN_NOV_1948 = [[114.6, 40.5], [115.0, 41.0], [115.9, 40.7], [116.7, 40.5], [117.5, 40.2], [118.5, 39.9], [118.8, 39.5], [118.3, 39.2], [117.8, 38.7], [117.0, 38.8], [116.2, 39.3], [115.6, 39.7], [114.9, 40.2]]
const ROC_PINGJIN_DEC_1948 = [[115.7, 39.6], [115.9, 40.4], [116.7, 40.4], [117.5, 39.8], [117.9, 39.1], [117.8, 38.7], [117.0, 38.8], [116.2, 39.2]]
const ROC_TAIYUAN = [[112.2, 37.6], [112.3, 38.1], [112.8, 38.1], [112.9, 37.6]]
const ROC_DATONG = [[113.0, 39.9], [113.0, 40.3], [113.6, 40.3], [113.6, 39.9]]
const ROC_ANYANG = [[114.15, 35.95], [114.15, 36.25], [114.55, 36.25], [114.55, 35.95]]
const ROC_ANQING = [[116.8, 30.4], [116.8, 30.7], [117.3, 30.7], [117.3, 30.4]]
const ROC_QINGDAO = [[120.0, 35.9], [120.0, 36.5], [120.8, 36.6], [120.9, 36.0]]
const ROC_SUIYUAN = [[106.5, 39.0], [106.5, 40.8], [108, 42.0], [110, 42.6], [112.0, 42.8], [112.5, 41.5], [112.3, 40.5], [111.5, 40.1], [110.8, 39.5], [110.2, 39.3], [109.2, 38.9], [108.0, 38.5], [107.0, 38.6]]
// What the Nationalists still held after the People's Republic was proclaimed: the south-west, with
// Guangxi and western Guangdong, at the end of October 1949 (Guangzhou fell on 14 October, Hengyang
// on 8 October); Sichuan west of Chongqing, Xikang, Yunnan, southern Guangxi and the Leizhou
// peninsula at the end of November (Guiyang 15 November, Guilin 22 November, Chongqing 30
// November); then Hu Zongnan's last base at Xichang (until 27 March 1950) and the armies driven
// into southern Yunnan after Lu Han went over (9 December; Mengzi fell in January 1950).
const ROC_SOUTHWEST_TAIL = [[110.5, 20.1], [109.5, 20.5], [108.0, 21.4], [106.5, 22.2], [105.0, 22.9], [103, 22.4], [101.5, 21.1], [99.5, 21.8], [98.0, 23.9], [97.3, 25.0], [98.5, 27.5], [98.0, 29.0], [97.0, 31.0]]
const ROC_OCT_1949 = [
  [96, 34.2], [99, 33.2], [101.5, 33.8], [103, 33.6], [104.5, 33.2], [105.5, 33.4], [106.8, 33.2], [108.5, 32.9], [110, 32.2], [110.8, 31.2], [110.8, 30.2],
  [110.6, 29.0], [110.8, 27.6], [111.0, 26.6], [111.4, 25.6], [112.0, 24.6], [111.8, 23.6], [111.6, 22.6], [111.6, 21.6], [112.0, 20.8], ...ROC_SOUTHWEST_TAIL,
]
const ROC_NOV_1949 = [
  [96, 34.2], [99, 33.2], [101.5, 33.8], [103, 33.6], [104.5, 33.2], [105.5, 33.4], [106.8, 33.2], [108.0, 33.0], [107.8, 32.0], [106.8, 30.8], [106.3, 29.8],
  [105.8, 28.6], [105.0, 27.6], [104.4, 26.5], [105.0, 25.0], [106.0, 24.0], [107.5, 23.6], [108.5, 23.3], [109.5, 22.8], [110.3, 22.3], [110.8, 21.9],
  [111.3, 21.4], ...ROC_SOUTHWEST_TAIL,
]
const ROC_XICHANG = [[101.6, 27.0], [101.6, 28.8], [102.8, 28.8], [102.8, 27.0]]
const ROC_MENGZI = [[102.4, 22.8], [102.4, 23.8], [104.0, 23.8], [104.0, 22.8]]
// Hainan (taken April 1950, the last fighting 1 May) and the Zhoushan islands (evacuated 16–19 May
// 1950), which the source keeps Nationalist until 2023.
const HAINAN_BOX = [108, 17.5, 111.5, 20.5]
const ZHOUSHAN_BOX = [121.5, 29.2, 123, 31]

const CPC = (from, to, draw) => ['Communist Party of China', from, to, { draw, within: [PRC, 1950], as: 'Communist Party of China', wikidata: Q.cpc, member: '' }]
const ROC = (from, to, draw) => ['Republic of China', from, to, { draw, within: [PRC, 1950], as: 'Republic of China', wikidata: Q.roc, member: '' }]

const CIVIL_WAR = [
  // The Republic of China everywhere first: China proper while the Red Army held Manchuria
  // (September 1945 – April 1946), then Manchuria too.
  ['Republic of China', '1945-09', '1946-04', { draw: CN_PROPER, within: [PRC, 1950], wikidata: Q.roc, member: '' }],
  ['Republic of China', '1946-05', '1949-09', { draw: CN_BOX, within: [PRC, 1950], wikidata: Q.roc, member: '' }],

  // September 1945 – October 1948: the liberated areas, shrinking in 1946–47, growing again in 1948.
  CPC('1945-09', '1947-02', CPC_SGN),
  CPC('1947-03', '1948-03', CPC_SGN_1947), // Yan'an lost 19 March 1947
  CPC('1948-04', '1948-10', CPC_SGN), // Yan'an retaken 22 April 1948
  CPC('1945-09', '1948-10', CPC_JINSUI),
  CPC('1945-09', '1946-09', CPC_CHAHAR), // Zhangjiakou lost 11 October 1946
  CPC('1945-09', '1948-10', CPC_JCJ),
  CPC('1945-09', '1948-10', CPC_JJLY),
  CPC('1945-09', '1947-01', CPC_SHANDONG_1945),
  CPC('1947-02', '1947-09', CPC_SHANDONG_1947), // Linyi lost 15 February 1947
  CPC('1947-10', '1948-03', CPC_SHANDONG_OCT_1947), // Yantai lost 1 October 1947
  CPC('1948-04', '1948-08', CPC_SHANDONG_1948), // Weixian 27 April, Yanzhou 13 July 1948
  CPC('1948-09', '1948-10', CPC_SHANDONG_SEP_1948), // Jinan 24 September 1948
  CPC('1945-09', '1946-08', CPC_SUWAN), // Huaiyin lost 19 September 1946
  CPC('1946-09', '1948-10', CPC_SUBEI_COAST),
  CPC('1945-09', '1946-06', CPC_ZHONGYUAN), // the breakout, 26 June 1946
  CPC('1947-09', '1948-02', CPC_DABIE),
  CPC('1947-11', '1948-10', CPC_SHIJIAZHUANG),
  CPC('1947-12', '1948-10', CPC_YUNCHENG),
  CPC('1948-04', '1948-10', CPC_WEST_HENAN),
  CPC('1948-05', '1948-10', CPC_LINFEN),
  CPC('1948-07', '1948-10', CPC_JINZHONG),
  CPC('1947-06', '1948-10', CPC_HEBEI_EAST),
  CPC('1948-07', '1948-10', CPC_YUWANSU),
  CPC('1948-10', '1948-10', CPC_ZHENGZHOU),
  // Eastern Inner Mongolia while the Red Army held Manchuria: the land the source leaves blank
  // (the Inner Mongolian autonomy movement, allied to the Communists).
  ['Communist Party of China', '1945-09', '1946-04', { draw: CPC_MANCHURIA, within: [PRC, 1950], under: true, as: 'Communist Party of China', wikidata: Q.cpc, member: '' }],
  // Manchuria, May 1946 – September 1949, with the Nationalists' share drawn over it.
  CPC('1946-05', '1949-09', CPC_MANCHURIA),
  ROC('1946-05', '1947-05', ROC_MANCHURIA_1946),
  ROC('1946-11', '1947-05', ROC_ANDONG_1946), // Andong 25 October, Tonghua early November 1946
  ROC('1947-06', '1948-01', ROC_RAILWAYS_1947), // the summer offensive, May–June 1947
  ROC('1948-02', '1948-02', ROC_RAILWAYS_FEB_1948), // Liaoyang, Anshan, Yingkou lost
  ROC('1948-03', '1948-09', ROC_LIAOXI_1948), // Siping 13 March, Jilin 9 March 1948
  ROC('1948-03', '1948-10', ROC_SHENYANG_1948),
  ROC('1948-03', '1948-09', ROC_CHANGCHUN_1948),
  ROC('1948-10', '1948-10', ROC_HULUDAO_1948),
  ROC('1946-09', '1948-10', ROC_CHENGDE),
  // November 1948 – September 1949: Huaihai, Pingjin, the Yangtze, the south and the north-west.
  CPC('1948-11', '1948-12', CPC_NOV_1948),
  CPC('1949-01', '1949-03', CPC_JAN_1949),
  CPC('1949-04', '1949-04', CPC_APR_1949),
  CPC('1949-05', '1949-06', CPC_MAY_1949),
  CPC('1949-07', '1949-07', CPC_JUL_1949),
  CPC('1949-08', '1949-08', CPC_AUG_1949),
  CPC('1949-09', '1949-09', CPC_SEP_1949),
  ROC('1948-11', '1948-11', ROC_XUZHOU),
  ROC('1948-12', '1948-12', ROC_CHENGUANZHUANG),
  ROC('1948-11', '1948-11', ROC_PINGJIN_NOV_1948),
  ROC('1948-12', '1948-12', ROC_PINGJIN_DEC_1948),
  ROC('1948-11', '1949-03', ROC_TAIYUAN),
  ROC('1948-11', '1949-03', ROC_DATONG),
  ROC('1948-11', '1949-04', ROC_ANYANG),
  ROC('1949-01', '1949-03', ROC_ANQING),
  ROC('1948-11', '1949-05', ROC_QINGDAO),
  ROC('1948-11', '1949-08', ROC_SUIYUAN),
  // October 1949 – May 1950: the People's Republic (drawn by the source from October 1949) takes the rest.
  ROC('1949-10', '1949-10', ROC_OCT_1949),
  ROC('1949-11', '1949-11', ROC_NOV_1949),
  ROC('1949-12', '1950-03', ROC_XICHANG),
  ROC('1949-12', '1949-12', ROC_MENGZI),
  ['Republic of China', '1950-05', '1951-09', { parts: HAINAN_BOX, rename: PRC, wikidata: Q.prc }],
  ['Republic of China', '1951-10', 2023, { parts: HAINAN_BOX, drop: true }], // drawn inside the PRC's own shape from here on
  ['Republic of China', '1950-05', '1951-09', { parts: ZHOUSHAN_BOX, rename: PRC, wikidata: Q.prc }],
  ['Republic of China', '1951-10', 2023, { parts: ZHOUSHAN_BOX, drop: true }],
]

export default [...JAPAN_WAR, ...CIVIL_WAR].map(([name, from, to, act]) => [name, from, to, act.draw && act.within ? { sea: true, ...act } : act])
