// The famous buildings of each city the game can show.
// For each one the city builder works out where it stands (the tightest rectangle around its
// OSM outline) and which OSM buildings it replaces; the game hides those only when it
// actually has a model for it.
//
// A landmark is picked either by its OSM id (`osm:`) or by its name in the map data (`name:`,
// a regular expression). Names survive a re-download of the map data, ids do not.

export const LANDMARKS = {
  manhattan: [
    { id: "chrysler", name: /^Chrysler Building$/i, h: 319 },
    { id: "grandcentral", osm: 265947358, h: 40 },
    // mapped as a building part plus a separate piece for the chapel behind it
    { id: "stpatricks", osm: 266010379, also: [266010403], h: 101 },
    { id: "library", name: /^Stephen A\. Schwarzman Building$/i, h: 31 },
    { id: "flatiron", name: /^Flatiron Building$/i, h: 87 },
    { id: "vessel", name: /^Vessel$/i, h: 46 },
    { id: "intrepid", name: /^USS Intrepid$/i, h: 47 },
    // the towers of the skyline (heights include spires and masts, as the models do)
    { id: "empirestate", osm: 34633854, h: 443 },
    { id: "onevanderbilt", osm: 265875648, h: 427 },
    { id: "rockefeller30", osm: 487519790, h: 260, fit: "tower" },
    { id: "bankofamerica", osm: 86121621, h: 366, fit: "tower" },
    { id: "metlife", osm: 137564642, h: 246 },
    { id: "citigroup", osm: 164105516, h: 279, fit: "tower" },
    { id: "nytimes", osm: 1860567, h: 319, fit: "tower" },
    { id: "hudsonyards30", osm: 264656626, h: 395, fit: "tower" },
    { id: "park432", osm: 261499924, h: 426, fit: "tower" },
    { id: "centralparktower", osm: 261509924, h: 472, fit: "tower" },
    { id: "one57", osm: 260283692, h: 306, fit: "tower" },
    { id: "steinway111", near: [549, -932], reach: 30, h: 435 },
    { id: "moma53", osm: 261504062, h: 320 },
    { id: "jpmorgan270", osm: 1240347246, h: 423 },
    { id: "hearst", osm: 265151748, h: 182 },
    { id: "helmsley", osm: 73850655, h: 172 },
    { id: "metlifetower", near: [-283, 1684], reach: 24, h: 213 },
    { id: "nylife", osm: 109280421, h: 187 },
    { id: "deutschebank", osm: 167923911, h: 229 },
    { id: "trump", osm: 265345374, h: 202 },
    { id: "chanin", osm: 265947366, h: 207 },
    { id: "gebuilding", osm: 137885993, h: 195 },
    { id: "waldorf", osm: 85393997, h: 191 },
    { id: "lipstick", near: [1276, -154], reach: 34, h: 138 },
    { id: "madison550", osm: 21151099, h: 197 },
    { id: "worldwide", osm: 265338408, h: 237 },
    { id: "cityspire", osm: 265150598, h: 248, fit: "tower" },
    { id: "via57", osm: 4463147, h: 142 },
    { id: "hudsonyards15", osm: 457386018, h: 279 },
    { id: "spiral", osm: 1021580375, h: 317 },
    { id: "shed", osm: 681503639, h: 40 },
    { id: "onetimessquare", osm: 266170825, h: 111 },
    { id: "msg", osm: 138141251, h: 46 },
    { id: "unsecretariat", osm: 137989966, h: 155 },
    { id: "plaza", osm: 9771573, h: 76 },
    { id: "carnegie", osm: 265148502, h: 60 },
    { id: "metopera", osm: 265354534, h: 38 },
    { id: "grace", osm: 266170792, h: 192 },
  ],

  // Guangzhou: the towers of the Zhujiang New Town and the Canton Tower on the river.
  guangzhou: [
    // 广州塔 / Canton Tower: a 450 m lattice tower with a 150 m mast
    { id: "cantontower", name: /^广州塔$/i, h: 600, fit: "tower" },
    { id: "westtower", name: /^广州国际金融中心.*$|^广州西塔$|^West Tower$/i, h: 440, fit: "tower" },
    { id: "easttower", name: /^广州周大福金融中心$|^周大福金融中心.*$|^广州东塔$/i, h: 530, fit: "tower" },
    { id: "ifc", name: /^合景国际金融广场$|^广州IFC$/i, h: 310, fit: "tower" },
    { id: "gaode", name: /^高德置地.*广场$/i, h: 195, fit: "tower" },
    { id: "yuexiufinance", name: /^越秀金融中心$/i, h: 209, fit: "tower" },
    { id: "fuliyingkai", name: /^富力盈凯广场$/i, h: 296, fit: "tower" },
    { id: "gtland", name: /^环球都会广场$/i, h: 318, fit: "tower" },
    { id: "litong", name: /^利通广场$/i, h: 303, fit: "tower" },
    { id: "tianyingwest", name: /^天盈广场西塔$/i, h: 180, fit: "tower" },
    { id: "tianyingeast", name: /^天盈广场东塔$/i, h: 180, fit: "tower" },
    { id: "tianhedatai", name: /^广州图书馆$/i, h: 58 },
    { id: "opera", name: /^广州大剧院$/i, h: 35 },
  ],
};

// The buildings that carry the giant screens. In Manhattan that is the "bowtie" where Broadway
// crosses 7th Avenue; in Guangzhou it is the stretch of Zhujiang East Road that faces Huacheng
// Square. The two ends are given as latitude and longitude, the reach in metres.
export const SCREENS = {
  manhattan: { from: [40.755867, -73.986785], to: [40.760072, -73.984415], reach: 78 },
  guangzhou: { from: [23.1185, 113.3305], to: [23.1265, 113.3305], reach: 62 },
};
