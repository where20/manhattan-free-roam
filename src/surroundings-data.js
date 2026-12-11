// The far field around the map: the streets, blocks, parks and towers that the game builds
// beyond the edge of the OpenStreetMap data. Each city has its own set of them.
//
// Approximate latitude, longitude anchors. Dimensions, including grid spacing, are in metres.
// Rotations give the bearing of the local long streets.

const MANHATTAN = {
  // the frame the far field is laid out in: +u across the island, +v uptown
  angle: 29,
  // the grid of each district: block size, lot size, how tall, how dense, how much it bends
  districts: {
    uptown: { bearing: 29, block: [235, 82], lot: 22, low: 13, high: 30, density: 0.93, warp: 5 },
    downtown: { bearing: 29, block: [155, 80], lot: 22, low: 17, high: 37, density: 0.91, warp: 7 },
    village: { bearing: 8, block: [122, 83], lot: 19, low: 11, high: 25, density: 0.90, warp: 19 },
    financial: { bearing: -17, block: [122, 96], lot: 31, low: 26, high: 56, density: 0.95, warp: 19 },
    hoboken: { bearing: 12, block: [112, 94], lot: 24, low: 10, high: 25, density: 0.91, warp: 7 },
    jerseyCity: { bearing: -11, block: [147, 112], lot: 30, low: 9, high: 22, density: 0.83, warp: 17 },
    palisades: { bearing: 24, block: [153, 89], lot: 24, low: 8, high: 20, density: 0.79, warp: 24 },
    queens: { bearing: -22, block: [158, 106], lot: 25, low: 8, high: 22, density: 0.87, warp: 13 },
    astoria: { bearing: 18, block: [152, 91], lot: 23, low: 8, high: 21, density: 0.88, warp: 19 },
    greenpoint: { bearing: 34, block: [136, 87], lot: 23, low: 9, high: 24, density: 0.90, warp: 11 },
    brooklyn: { bearing: -29, block: [158, 96], lot: 24, low: 9, high: 27, density: 0.90, warp: 18 },
    southBrooklyn: { bearing: 40, block: [171, 100], lot: 24, low: 8, high: 23, density: 0.83, warp: 16 },
    bronx: { bearing: -8, block: [152, 100], lot: 27, low: 10, high: 29, density: 0.86, warp: 25 },
  },
  // where each district reaches: [across from, across to, from north, to north] in its own frame
  gridExtents: {
    village: [-3600, 2650, 1250, 6300], financial: [-4650, 2250, 3400, 16900],
    hoboken: [-5000, -1500, -1560, 3150], jerseyCity: [-10100, -2700, 3000, 16900],
    palisades: [-17700, 6500, -17000, 16900], queens: [2100, 17700, -15000, 8600],
    astoria: [2300, 5700, -4900, -470], greenpoint: [1420, 7260, 1750, 5330],
    brooklyn: [-2550, 17700, 4100, 9410], southBrooklyn: [-2800, 17700, 8380, 16900],
    bronx: [1880, 17700, -17000, -2350],
  },
  // [name, latitude, longitude, east/west and north/south spread, peak intensity]
  skylines: [
    ['Financial District', 40.7092, -74.0099, 595, 495, 170],
    ['Civic Center', 40.7148, -74.0030, 370, 390, 66],
    ['Union Square', 40.7355, -73.9910, 510, 355, 49],
    ['Lower East Side', 40.7169, -73.9870, 560, 680, 46],
    ['Upper West Side', 40.7902, -73.9744, 535, 1320, 51],
    ['Upper East Side', 40.7802, -73.9517, 480, 1300, 52],
    ['Harlem', 40.8093, -73.9461, 780, 440, 46],
    ['Washington Heights', 40.8447, -73.9389, 750, 1020, 24],
    ['South Bronx', 40.8179, -73.9286, 790, 750, 37],
    ['Long Island City', 40.7476, -73.9405, 490, 530, 114],
    ['Queens waterfront', 40.7438, -73.9580, 185, 730, 77],
    ['Astoria waterfront', 40.7711, -73.9336, 385, 585, 38],
    ['Greenpoint Landing', 40.7370, -73.9616, 235, 350, 78],
    ['Williamsburg waterfront', 40.7193, -73.9656, 220, 810, 63],
    ['Downtown Brooklyn', 40.6904, -73.9849, 650, 530, 139],
    ['Jersey City', 40.7185, -74.0377, 630, 820, 138],
    ['Journal Square', 40.7325, -74.0627, 335, 430, 94],
    ['Hoboken waterfront', 40.7424, -74.0269, 230, 1020, 58],
    ['Weehawken waterfront', 40.7688, -74.0186, 265, 645, 41],
  ],
  // A handful of silhouettes fix the location and scale of the larger clusters.
  // [latitude, longitude, half width, half depth, height, style, spire height]
  peaks: [
    [40.71274, -74.01338, 30, 30, 417, 'glass', 124], // One World Trade Center
    [40.71080, -74.01145, 23, 28, 306, 'glass'],
    [40.71035, -74.01100, 20, 21, 272, 'glass'],
    [40.71218, -74.00817, 17, 24, 224, 'stone', 17],
    [40.70690, -74.00730, 19, 16, 262, 'stone', 28],
    [40.70693, -74.00999, 18, 20, 253, 'stone', 30],
    [40.69028, -73.98195, 23, 23, 325, 'dark'], // Brooklyn Tower
    [40.68845, -73.98042, 21, 27, 219, 'glass'],
    [40.69458, -73.98521, 23, 27, 205, 'glass'],
    [40.74724, -73.94317, 22, 24, 237, 'glass'], // Skyline Tower, LIC
    [40.74747, -73.94441, 25, 26, 205, 'glass'],
    [40.75044, -73.93955, 20, 23, 189, 'glass'],
    [40.71615, -74.03412, 26, 31, 274, 'glass'], // 99 Hudson
    [40.71320, -74.03472, 30, 29, 226, 'glass'],
    [40.72186, -74.03526, 22, 28, 213, 'glass'],
    [40.73305, -74.06144, 28, 26, 206, 'glass'],
  ],
  // [latitude, longitude, half sizes, bearing, tree cover]. Central Park has its
  // own footprint and water within it.
  parks: [
    [40.7929, -73.9811, 79, 1560, 31, 0.76], // Riverside Park
    [40.8186, -73.9610, 105, 1060, 26, 0.58],
    [40.8059, -73.9588, 72, 430, 29, 0.78], // Morningside
    [40.8052, -73.9443, 132, 157, 28, 0.66], // Marcus Garvey
    [40.8203, -73.9466, 86, 418, 21, 0.76],
    [40.8282, -73.9440, 155, 480, 20, 0.61], // Jackie Robinson
    [40.8529, -73.9386, 195, 520, 35, 0.78], // Fort Tryon
    [40.8721, -73.9262, 420, 465, 21, 0.78], // Inwood Hill
    [40.7790, -73.9437, 84, 174, 32, 0.53], // Carl Schurz
    [40.7800, -73.9280, 180, 385, -18, 0.47], // Astoria Park
    [40.7591, -73.9358, 185, 178, -23, 0.35], // Queensbridge / Ravenswood grounds
    [40.7415, -73.9574, 100, 220, 26, 0.31], // Gantry and Hunters Point
    [40.7210, -73.9525, 157, 227, 22, 0.42], // McCarren
    [40.7000, -73.9984, 70, 360, -30, 0.37], // Brooklyn Bridge Park
    [40.6720, -73.9701, 535, 1170, -14, 0.55], // Prospect Park
    [40.6548, -73.9915, 625, 910, 43, 0.51], // Green-Wood
    [40.7066, -74.0619, 157, 385, 45, 0.31], // Berry Lane / rail corridor
    [40.7186, -74.0806, 370, 590, 25, 0.46], // Lincoln Park
    [40.6929, -74.0473, 475, 1050, -35, 0.24], // Liberty State Park
    [40.7470, -73.8400, 745, 1450, 5, 0.36], // Flushing Meadows
    [40.8560, -73.8730, 1110, 1080, 27, 0.68], // Bronx Park
    [40.7812, -74.0290, 155, 705, 26, 0.68], // Palisades slope
  ],
  // Signed distances from these corridors give broad lots and low roofs.
  // [latitude, longitude, spread x/z, strength]
  industry: [
    [40.731, -73.936, 1020, 470, 0.99], // Newtown Creek and Sunnyside rail yards
    [40.746, -73.926, 1070, 305, 0.77],
    [40.705, -73.965, 450, 660, 0.87], // Navy Yard
    [40.678, -74.007, 705, 590, 0.97], // Red Hook
    [40.657, -74.020, 590, 1180, 0.99], // Sunset Park
    [40.700, -74.062, 850, 800, 0.77], // Jersey City rail and port land
    [40.672, -74.088, 1260, 1450, 0.96], // Bayonne
    [40.805, -73.912, 780, 565, 0.79], // Bronx waterfront
    [40.777, -73.879, 1110, 565, 0.90], // airport approaches and industrial flats
  ],
  // Suspension spans outside the playable map, with their approximate approaches.
  // [start lat/lon, end lat/lon, tower fraction, deck, tower top, half deck width, colour]
  bridges: [
    [[40.7109, -74.0008], [40.7017, -73.9920], 0.28, 42, 83, 13, [145, 129, 108]], // Brooklyn
    [[40.7127, -73.9945], [40.7019, -73.9847], 0.27, 49, 102, 14, [91, 116, 125]], // Manhattan
    [[40.7172, -73.9803], [40.7091, -73.9638], 0.26, 40, 94, 16, [118, 123, 120]], // Williamsburg
    [[40.8534, -73.9650], [40.8498, -73.9400], 0.25, 66, 185, 19, [126, 137, 136]], // George Washington
  ],
  // The rivers. The first cross-section of each extension is inside the original water,
  // the next one matches the cut in the OSM export.
  rivers: [
    [ // Hudson, from the map's northern water cap toward the Palisades
      [[-821, -4225], [163, -3748]], [[-801.7, -4258.2], [188.1, -3784.7]],
      [[-280, -5210], [811, -4770]], [[550, -6820], [1820, -6275]],
      [[1860, -9510], [3210, -8950]], [[3910, -13500], [5220, -12900]],
      [[5500, -16100], [6850, -15500]],
    ],
    [ // Lower Hudson
      [[-4120, 4520], [-2805, 4520]], [[-4128.1, 4545.6], [-2808.6, 4545.6]],
      [[-4300, 5060], [-2640, 5060]], [[-4490, 5600], [-2630, 5600]],
      [[-4700, 6150], [-2760, 6150]],
    ],
    [ // East River and the Sound
      [[3505, -1853], [4165, -1615]], [[3530.2, -1896], [4190, -1650]],
      [[3940, -2380], [4600, -2150]], [[4800, -2870], [5410, -2260]],
      [[6220, -3340], [6530, -2570]], [[8670, -3930], [9040, -2910]],
      [[12100, -4760], [12580, -3470]], [[15800, -6330], [16400, -4710]],
    ],
    [ // Harlem River from Hell Gate to Spuyten Duyvil
      [[3870, -2090], [4085, -2180]], [[3990, -3000], [4200, -3060]],
      [[4160, -3910], [4510, -4080]], [[4490, -4870], [4830, -4900]],
      [[4370, -5735], [4590, -5800]], [[4230, -6330], [4440, -6370]],
      [[4080, -7010], [4305, -7060]], [[3970, -7880], [4250, -8010]],
      [[4240, -8700], [4510, -8760]], [[4630, -9490], [4880, -9560]],
      [[5140, -10250], [5370, -10310]], [[5660, -11100], [5900, -11120]],
      [[5880, -11930], [6150, -11950]], [[6000, -12920], [6260, -12980]],
      [[5730, -13350], [5850, -13540]], [[5170, -13370], [5210, -13630]],
    ],
    [ // East River around the Battery
      [[785, 4520], [1369, 4520]], [[777.5, 4545.6], [1361.6, 4545.6]],
      [[390, 5050], [1030, 5010]], [[-290, 5410], [455, 5230]],
      [[-945, 5480], [-420, 5640]], [[-1590, 5690], [-1040, 5890]],
      [[-2110, 5960], [-1480, 6100]], [[-2760, 6150], [-1475, 6150]],
    ],
    [ // Upper Bay
      [[-4700, 6150], [-1475, 6150]], [[-5410, 6580], [-1440, 6580]],
      [[-5830, 7440], [-1860, 7440]], [[-6370, 8550], [-2410, 8550]],
      [[-6780, 9260], [-2820, 9260]], [[-7670, 10800], [-2770, 10800]],
      [[-8740, 13200], [-3420, 13200]], [[-9580, 16400], [-4660, 16400]],
    ],
    [ // Newtown Creek
      [[4915, 3520], [4915, 4260]], [[4945.4, 3502.5], [4945.4, 4279.8]],
      [[5170, 3650], [5160, 4220]], [[5440, 3970], [5420, 4110]],
      [[5850, 4210], [5810, 4270]],
    ],
  ],
  islands: [
    [-3230, 7310, -2975, 6920, -2730, 6970, -2510, 7270, -2535, 7590, -2775, 7710, -3130, 7570],
    [-5220, 7350, -5050, 7330, -4955, 7440, -5095, 7550, -5210, 7510],
    [-4880, 6245, -4730, 6205, -4600, 6320, -4705, 6380, -4875, 6340],
  ],
  // Central Park, in the street frame
  park: { west: -451, east: 389, south: 1216, north: 5270 },
  // the avenues of the two core districts, in the street frame
  avenues: [-1600, -1286, -1010, -739, -465, -193, 81, 392, 548,
    701, 859, 1012, 1228, 1458, 1675, 1905, 2120],
  crossStreets: [
    -2699, -2624, -2545, -2464, -2377, -2289, -2209, -2134, -2060, -1986, -1912,
    -1836, -1760, -1674, -1591, -1513, -1433, -1357, -1279, -1199, -1122, -1043,
    -965, -887, -803, -719, -640, -563, -486, -406, -328, -250, -166, -80, -2,
    78, 157, 236, 315, 395, 474, 553, 633, 711, 791, 871, 949, 1034, 1121, 1198,
    1277, 1357, 1436, 1515, 1594, 1673, 1754, 1834, 1913, 1992, 2071, 2152,
    2238, 2324, 2404, 2485, 2565, 2646, 2725, 2812, 2898,
  ],
  // Broadway, the diagonal that cuts across the grid
  broadway: [
    [-420, 2470], [-564, 2780], [-720, 3180], [-797, 3590], [-860, 4050], [-914, 4650],
    [-922, 5180], [-893, 5660], [-800, 6100], [-680, 6650], [-540, 7290], [-366, 8110],
  ],
  // the west bank: the land across the Hudson, with the Palisades hills on it
  jersey: true,
  jerseyBank: [
    [-800, -4300], [-2400, -4600], [-3900, -5100], [-5200, -5900], [-6300, -7100],
    [-7400, -8700], [-8500, -10800], [-9400, -13400], [-10200, -16600],
  ],
  // which parts of Manhattan's own furniture this city has
  centralPark: true,
  hills: true,
  // the core districts get their avenues and cross streets on the real street plan
  fixedGrid: ['uptown', 'downtown'],
  extraStreets: ['uptown'],
  coreDistricts: ['uptown', 'downtown'],
  // the name each district's buildings are filed under
  groupOf: (name, z, v) => name === 'palisades' ? (z < -3500 ? 'North Jersey' : 'New Jersey inland')
    : name === 'hoboken' || name === 'jerseyCity' ? 'Hudson waterfront'
      : name === 'astoria' || name === 'queens' ? 'Queens'
        : name === 'greenpoint' || name === 'brooklyn' || name === 'southBrooklyn' ? 'Brooklyn'
          : name === 'bronx' ? 'The Bronx' : v >= 0 ? 'Upper Manhattan' : 'Lower Manhattan',
};

const GUANGZHOU = {
  // the grid of the Pearl River Delta runs close to north-south
  angle: 8,
  districts: {
    tianhe: { bearing: 8, block: [196, 96], lot: 25, low: 19, high: 46, density: 0.93, warp: 6 },
    yuexiu: { bearing: 8, block: [172, 90], lot: 23, low: 15, high: 33, density: 0.90, warp: 10 },
    liwan: { bearing: -12, block: [154, 96], lot: 22, low: 12, high: 25, density: 0.88, warp: 15 },
    haizhu: { bearing: 8, block: [178, 94], lot: 24, low: 13, high: 27, density: 0.89, warp: 11 },
    panyu: { bearing: 22, block: [188, 106], lot: 26, low: 9, high: 21, density: 0.82, warp: 19 },
    baiyun: { bearing: -8, block: [212, 122], lot: 28, low: 8, high: 19, density: 0.76, warp: 23 },
    huangpu: { bearing: 15, block: [198, 112], lot: 26, low: 9, high: 23, density: 0.80, warp: 17 },
  },
  gridExtents: {
    tianhe: [-6000, 6000, -9000, -1200],
    yuexiu: [1000, 8000, -4000, 2200],
    liwan: [-9000, -1600, -3200, 3200],
    haizhu: [-7000, 1400, 1300, 5200],
    panyu: [1200, 9000, 1600, 6400],
    baiyun: [-9000, -2200, -3400, -800],
    huangpu: [4200, 13000, -2200, 3400],
  },
  // [name, latitude, longitude, east/west and north/south spread, peak intensity]
  skylines: [
    ['Zhujiang New Town', 23.1190, 113.3270, 540, 640, 175],
    ['Tianhebei', 23.1360, 113.3240, 430, 380, 92],
    ['Yuan cun', 23.1100, 113.3190, 380, 340, 68],
    ['Pazhou', 23.0975, 113.3300, 440, 430, 96],
    ['Chigang', 23.1040, 113.3160, 360, 330, 58],
    ['Huangpu', 23.0900, 113.4200, 620, 700, 78],
    ['Baiyun New Town', 23.1720, 113.2600, 520, 480, 62],
  ],
  peaks: [
    [23.1312, 113.4520, 26, 26, 248, 'glass'], // Huangpu
    [23.1752, 113.2602, 30, 30, 196, 'glass'], // Baiyun New Town
    [23.0082, 113.3452, 24, 24, 176, 'glass'], // Panyu
    [23.0620, 113.4600, 22, 22, 142, 'stone'], // the university town
    [23.1500, 113.4100, 20, 20, 118, 'dark'],
  ],
  // [latitude, longitude, half sizes, bearing, tree cover]
  parks: [
    [23.1770, 113.2960, 1250, 2050, 32, 0.82], // Baiyun Mountain
    [23.1290, 113.2960, 330, 300, 24, 0.74], // Yuexiu Park
    [23.1240, 113.3160, 280, 240, 22, 0.70], // Zhujiang Park
    [23.1360, 113.3150, 260, 300, 24, 0.68], // Yangcheng Park
    [23.0620, 113.3200, 520, 760, 18, 0.62], // Haizhu wetland
    [23.1000, 113.3500, 430, 520, 26, 0.74], // South China Botanical Garden
    [23.0950, 113.3350, 360, 300, 20, 0.52], // Pazhou wetland
    [23.1610, 113.3450, 380, 420, 22, 0.58], // East of Tianhe
  ],
  // [latitude, longitude, spread x/z, strength]
  industry: [
    [23.1560, 113.2680, 1150, 620, 0.96], // the Baiyun workshops
    [23.0880, 113.4380, 980, 760, 0.94], // Huangpu development zone
    [23.0180, 113.3300, 900, 820, 0.92], // Panyu
    [23.1250, 113.3550, 520, 380, 0.74], // the old industrial belt
  ],
  // [start lat/lon, end lat/lon, tower fraction, deck, tower top, half deck width, colour]
  bridges: [
    [[23.1092, 113.3180], [23.1068, 113.3310], 0.30, 22, 46, 11, [148, 146, 138]], // Haiyin
    [[23.1082, 113.3230], [23.1062, 113.3330], 0.30, 20, 42, 10, [150, 148, 140]], // Renmin
    [[23.1120, 113.3320], [23.1100, 113.3440], 0.30, 20, 40, 10, [146, 144, 138]], // Jiangwan
  ],
  // The Pearl River runs through the middle of the map, so the far field has no water of its own.
  rivers: [],
  islands: [],
  park: { west: -451, east: 389, south: 1216, north: 5270 },
  avenues: [],
  crossStreets: [],
  broadway: [],
  jersey: false,
  jerseyBank: [],
  centralPark: false,
  hills: false,
  fixedGrid: [],
  extraStreets: [],
  coreDistricts: ['tianhe', 'yuexiu'],
  // the name each district's buildings are filed under
  groupOf: (name) => ({
    tianhe: '天河', yuexiu: '越秀', liwan: '荔湾', haizhu: '海珠',
    panyu: '番禺', baiyun: '白云', huangpu: '黄埔',
  })[name] || name,
};

// Which district a point belongs to. Manhattan's is a piece of geography: the rivers, the
// boroughs and the shape of the island. Guangzhou's fans out from the middle of the map.
MANHATTAN.districtAt = (x, z, u, v) => {
  if (x < bankAt(MANHATTAN, z) + 465) {
    if (x < bankAt(MANHATTAN, z) - 1150 + 220 * Math.sin(z / 1120) || z < -1450) return 'palisades';
    return z < 3100 ? 'hoboken' : 'jerseyCity';
  }
  const channel = z < 900 ? 2380 - 0.62 * z : 2150 - 0.27 * (z - 900);
  if (z < -3650 && x > 4350 + Math.max(0, -z - 8000) * 0.34 && x < 5450 - (z + 3650) * 1.55) return 'bronx';
  if (x > channel || (z > 5270 && x > -500 - 0.33 * (z - 5270))) {
    if (z < -520) return x < 5300 + 0.46 * z ? 'astoria' : 'queens';
    if (z < 2010 + 0.24 * (x - 2800)) return 'queens';
    if (z < 4670 + 0.12 * (x - 2200) && x < 7200) return 'greenpoint';
    return z < 8940 + 410 * Math.sin(x / 1410) ? 'brooklyn' : 'southBrooklyn';
  }
  if (v < -4970 + 320 * Math.sin(u / 330)) return 'financial';
  if (v < -2580 + 0.22 * (u + 180) + 90 * Math.sin(u / 310)) return 'village';
  return v > 0 ? 'uptown' : 'downtown';
};

GUANGZHOU.districtAt = (x, z) => {
  if (x < -3400) return z < 400 ? 'liwan' : 'baiyun';
  if (x > 3800) return 'huangpu';
  if (z < -3200) return x < 400 ? 'baiyun' : 'tianhe';
  if (z > 3600) return 'panyu';
  if (z < -700) return x < 700 ? 'baiyun' : 'tianhe';
  if (z > 900) return x < 700 ? 'haizhu' : 'panyu';
  return x < 0 ? 'liwan' : 'yuexiu';
};

// The land across the Hudson. Only Manhattan has one.
export function bankAt(profile, z) {
  if (!profile.jersey) return -Infinity;
  const bank = profile.jerseyBank;
  for (let i = 1; i < bank.length; i++) {
    const [b, y] = bank[i];
    if (z < y) {
      const [a, x] = bank[i - 1];
      return x + ((b - x) * (z - y)) / (a - y);
    }
  }
  return bank.at(-1)[1];
}

export const PROFILES = { manhattan: MANHATTAN, guangzhou: GUANGZHOU };
export const DEFAULT_PROFILE = 'manhattan';
