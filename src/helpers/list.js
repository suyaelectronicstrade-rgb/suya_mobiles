// Map specification keys to their API data keys
export const specToDataMap = {
  ram: 'ramSizes',
  internalStorage: 'internalStorage', // was 'storage'
  screenSize: 'screenSizes', // was 'display'
  batteryCapacity: 'batteryCapacities', // was 'battery'
  camera: 'cameraQualities',
  condition: 'conditions',
  modelName: 'modelNames',
  launchDate: 'launchDates',
  colorOption: 'colorOptions',
  inTheBox: 'inTheBoxItems',
  formFactor: 'formFactors',
  price: 'prices',
  PaymentMethods: 'paymentMethods',
  ramType: 'ramTypes',
  expandableUpTo: 'expandableStorageSizes',
  memoryCardSlotType: 'memoryCardSlotTypes',
  storageType: 'storageTypes',
  processorBrand: 'processorBrand',
  processorTypes: 'processorTypes', // was 'processorType'
  coreType: 'coreTypes',
  clockSpeed: 'clockSpeeds',
  gpu: 'gpus',
  mainLens: 'mainLenses',
  ultraWideLens: 'ultraWideLenses',
  additionalLens: 'additionalLenses',
  feature: 'features',
  videoRecording: 'videoRecordings',
  batteryType: 'batteryTypes',
  chargingSpeed: 'chargingSpeeds',
  resolution: 'resolutions',
  aspectRatio: 'aspectRatios',
  displayType: 'displayTypes',
  refreshRate: 'refreshRates',
  notchType: 'notchType',
  touchSamplingRate: 'touchSamplingRates',
  screenGlassType: 'screenGlassTypes',
  simType: 'simTypes',
  networkSupport: 'networkSupports',
  wifiVersion: 'wifiVersions',
  bluetoothVersion: 'bluetoothVersions',
  biometric: 'biometrics',
  otherUnlockMethod: 'otherUnlockMethods',
  dimension: 'dimensions',
  weight: 'weights',
  material: 'materials',
  buildType: 'buildType',
  ipRating: 'ipRatings',
  android: 'android', // was 'androidVersion'
  ios: 'ios', // was 'iosVersion'
  expandableStorage: 'expandableStorage', // new key
  lenses: 'lenses', // new key
  fastCharging: 'fastCharging', // new key
  wirelessCharging: 'wirelessCharging', // new key
  chargerIncluded: 'chargerIncluded', // new key
  simSlots: 'simSlots', // new key
  hotspotSupport: 'hotspotSupport', // new key
  gps: 'gps', // new key
  nfc: 'nfc', // new key
  infrared: 'infrared', // new key
  faceUnlock: 'faceUnlock', // new key
  customUIByBrand: 'customUIByBrand' // new key
};

// Group specifications into categories
export const specCategories = {
  basicInfo: ['brand', 'modelName', 'price', 'condition'],
  display: ['screenSize', 'resolution', 'refreshRate', 'displayType', 'screenGlassType'],
  performance: ['ram', 'storage', 'processor', 'gpu'],
  camera: ['mainCamera', 'ultraWideCamera', 'frontCamera', 'videoRecording'],
  battery: ['batteryCapacity', 'chargingSpeed', 'wirelessCharging'],
  features: ['fingerprint', 'faceUnlock', 'ipRating', 'simType'],
  connectivity: ['networkSupport', 'wifi', 'bluetooth', 'nfc']
};


// Group specifications by category
export const specGroups = {
  basic: ['modelName', 'launchDate', 'condition', 'formFactor'],
  memory: ['ram', 'ramType', 'internalStorage', 'expandableUpTo', 'memoryCardSlotType', 'storageType'],
  processor: ['processorBrand', 'processorTypes', 'coreType', 'clockSpeed', 'gpu'],
  camera: ['camera', 'mainLens', 'ultraWideLens', 'additionalLens', 'feature', 'videoRecording'],
  display: ['screenSize', 'resolution', 'aspectRatio', 'displayType', 'refreshRate', 'notchType', 'touchSamplingRate', 'screenGlassType'],
  battery: ['batteryCapacity', 'batteryType', 'chargingSpeed', 'wirelessCharging'],
  connectivity: ['simType', 'networkSupport', 'wifiVersion', 'bluetoothVersion', 'gps', 'nfc'],
  security: ['biometric', 'otherUnlockMethod', 'faceUnlock'],
  physical: ['dimension', 'weight', 'material', 'buildType', 'ipRating'],
  software: ['android', 'ios'],
  packaging: ['colorOption', 'inTheBox', 'PaymentMethods']
};


// Mock data for brands, models and variants
export const BRANDS = [
  { id: '1', name: 'Apple' },
  { id: '2', name: 'Samsung' },
  { id: '3', name: 'Google' },
  { id: '4', name: 'OnePlus' },
  { id: '5', name: 'Nothing' },
  { id: '6', name: 'Xiaomi' },
];

export const MODELS = [
  { id: '1', brandId: '1', name: 'iPhone 14', basePrice: 45000 },
  { id: '2', brandId: '1', name: 'iPhone 13', basePrice: 38000 },
  { id: '3', brandId: '2', name: 'Galaxy S23', basePrice: 52000 },
  { id: '4', brandId: '3', name: 'Pixel 7', basePrice: 42000 },
  { id: '5', brandId: '4', name: 'OnePlus 11', basePrice: 39999 },
];

export const VARIANTS = [
  { id: '1', modelId: '1', ram: '8GB', storage: '128GB', basePrice: 45000, defectPercentages: {} },
  { id: '2', modelId: '1', ram: '8GB', storage: '256GB', basePrice: 55000, defectPercentages: {} },
  { id: '3', modelId: '1', ram: '8GB', storage: '512GB', basePrice: 65000, defectPercentages: {} },
  { id: '4', modelId: '2', ram: '8GB', storage: '128GB', basePrice: 38000, defectPercentages: {} },
  { id: '5', modelId: '2', ram: '8GB', storage: '256GB', basePrice: 48000, defectPercentages: {} },
];

export const defectCategories = {
  "General Questions": [
    "call_functionality", "touch_screen", "original_screen",
    "warranty (Bonus)", "gst_bill (Bonus)",
  ],
  "Defects Selection": [
    "screen_broken", "screen_deadspot", "body_scratch", "panel_missing",
  ],
  "Screen Physical Condition": [
    "screen_cracked", "screen_chipped",
    "screen_scratches_many", "screen_scratches_few",
  ],
  "Screen Defects Details": [
    "dead_pixels_heavy", "dead_pixels_many", "dead_pixels_few", "dead_pixels_none",
    "visible_lines_yes", "visible_lines_edges", "visible_lines_none",
    "discoloration_major", "discoloration_minor", "discoloration_none"
  ],
  "Body defects and Scratches": [
    'body_scratches_many', 'body_scratches_few', 'body_scratches_none',
    'body_dents_many', 'body_dents_few', 'body_dents_none'
  ],
  "Body defects and Panels": [
    "panel_cracked", "panel_good", "device_bent_yes", "screen_loose", "device_straight"
  ],
  "Functionals Related": [
    "front_camera", "back_camera", "volume_button", "touch", "wifi", "speaker", "silent_button", "face_sensor", "power_button", "charging_port",
    "audio_receiver", "camera_glass", "microphone", "bluetooth", "vibrator", "proximity", "battery_service (Health is less than 80%)", "battery_health_80_85 (Battery Health 80-85%)", "battery_health_85_90 (Battery Health 85-90%)", "battery_health_90_95 (Battery Health 90-95%)", "battery_health_95_100 (Battery Health 95-100%)"
  ],
  "Warranty and Bill": [
    "below_3_months", "three_months_6_months", "six_months_11_months", "above_11_months"
  ],
  "Missing Items": [
    "original_box (Bonus)", "original_charger (Bonus)"
  ]
};

// Default defect percentages (impact on device value)
export const DEFAULT_DEFECT_PERCENTAGES = {
  // questionable
  call_functionality: 70,
  touch_screen: 85,
  original_screen: 55,
  warranty: 0,
  gst_bill: 0,

  // Screen Related Defects
  screen_broken: 0,
  screen_deadspot: 0,
  body_scratch: 0,
  panel_missing: 0,
  screen_cracked: 60,
  screen_chipped: 60,
  screen_scratches_many: 25,
  screen_scratches_few: 20,

  // Display Quality Issues
  dead_pixels_heavy: 75,
  dead_pixels_many: 75,
  dead_pixels_few: 70,
  dead_pixels_none: 0,
  visible_lines_yes: 55,
  visible_lines_edges: 55,
  visible_lines_none: 0,
  discoloration_major: 95,
  discoloration_minor: 80,
  discoloration_none: 0,

  // Body & Physical Condition
  body_scratches_many: 25,
  body_scratches_few: 18,
  body_scratches_none: 0,
  body_dents_many: 20,
  body_dents_few: 15,
  body_dents_none: 0,

  // Body Panels & Structure
  panel_cracked: 25,
  panel_good: 0,
  device_bent_yes: 50,
  screen_loose: 15,
  device_straight: 0,

  // Functional Problems
  front_camera: 30,
  back_camera: 35,
  volume_button: 20,
  touch: 0,
  wifi: 30,
  speaker: 25,
  silent_button: 20,
  face_sensor: 30,
  power_button: 15,
  charging_port: 30,
  audio_receiver: 25,
  camera_glass: 15,
  microphone: 25,
  bluetooth: 25,
  vibrator: 15,
  proximity: 25,
  battery_service: 25,
  battery_health_80_85: 10,
  battery_health_85_90: 15,
  battery_health_90_95: 20,
  battery_health_95_100: 25,

  // Warranty and Bill
  below_3_months: 0,
  three_months_6_months: 5,
  six_months_11_months: 10,
  above_11_months: 15,

  // Missing Accessories
  original_box: 0,
  original_charger: 0
};

// Xiaomi
export const xiaomiSeries = [
  'Redmi 5 Series',
  'Redmi 6 Series',
  'Redmi 7 Series',
  'Redmi 8 Series',
  'Redmi 9 Series',
  'Redmi 10 Series',
  'Redmi 11 Series',
  'Redmi 12 Series',
  'Redmi 13 Series',
  'Redmi 14 Series',
  'Redmi A Series',
  'Redmi Note Series',
  'Redmi Y Series',
  'Redmi K Series',
  'Xiaomi Series',
];


// Samsung
export const samsungSeries = [
  'Galaxy A Series',
  'Galaxy J Series',
  'Galaxy Note Series',
  'Galaxy On Series',
  'Galaxy S Series',
  'Galaxy C Series',
  'Galaxy M Series',
  'Galaxy Fold Series',
  'Galaxy Z Flip Series',
  'Galaxy F Series',
];

// Vivo
export const vivoSeries = [
  'V Series',
  'X Series',
  'Y Series',
  'Nex Series',
  'Z Series',
  'S Series',
  'U Series',
  'T Series',
];

// Oppo
export const oppoSeries = [
  'A Series',
  'F Series',
  'K Series',
  'Reno Series',
  'Find X Series',
  'Find N Series',
  'Other Oppo Smartphones',
];

// Realme
export const realmeSeries = [
  'Realme 1 Series',
  'Realme 2 Series',
  'Realme 3 Series',
  'Realme 4 Series',
  'Realme 5 Series',
  'Realme 6 Series',
  'Realme 7 Series',
  'Realme 8 Series',
  'Realme 9 Series',
  'Realme 10 Series',
  'Realme 11 Series',
  'Realme 12 Series',
  'Realme 13 Series',
  'Realme 14 Series',
  'Realme C Series',
  'Realme X Series',
  'Realme U Series',
  'Realme Narzo Series',
  'Realme GT Series',
  'Realme P Series',
];


// Motorola
export const motorolaSeries = [
  'Moto E Series',
  'Moto G Series',
  'Moto Z Series',
  'Moto One Series',
  'Moto Edge Series',
  'Moto Razr Series',
];


// Lenovo
export const lenovoSeries = [
  'K Series',
  'Z Series',
];

// Nokia
export const nokiaSeries = [
  'Nokia 2 Series',
  'Nokia 3 Series',
  'Nokia 4 Series',
  'Nokia 5 Series',
  'Nokia 6 Series',
  'Nokia 7 Series',
  'Nokia 8 Series',
  'Nokia C Series',
  'Nokia G Series',
  'Nokia X Series',
];



// Honor
export const honorSeries = [
  'Honor 7 Series',
  'Honor 8 Series',
  'Honor 9 Series',
  'Honor 10 Series',
  'Honor 20 Series',
  'Honor 200 Series',
  'Honor Play Series',
];



// Google Pixel
export const pixelSeries = [
  'Pixel 6 Series',
  'Pixel 7 Series',
  'Pixel 8 Series',
  'Pixel 9 Series',
];



// Infinix
export const infinixSeries = [
  'S Series',
  'Zero Series',
  'Hot Series',
  'Note Series',
  'GT Series',
];



// Tecno
export const tecnoSeries = [
  'Phantom Series',
  'Camon Series',
  'Spark Series',
  'Pova Series',
];



// iQOO
export const iqooSeries = [
  'iQOO Series',
  'iQOO Z Series',
  'iQOO Neo Series',
  'iQOO 7 Series',
  'iQOO 8 Series',
  'iQOO 9 Series',
  'iQOO 10 Series',
  'iQOO 11 Series',
  'iQOO 12 Series',
  'iQOO 13 Series',
];



// Nothing
export const nothingSeries = [
  'Nothing',
  'CMF',
];

// Apple
export const appleSeries = [
  'iPhone 11 Series',
  'iPhone 12 Series',
  'iPhone 13 Series',
  'iPhone 14 Series',
  'iPhone 15 Series',
  'iPhone 16 Series',
  'iPhone 17 Series',
  'iPhone SE Series',
];



// OnePlus
export const oneplusSeries = [
  'OnePlus 6 Series',
  'OnePlus 7 Series',
  'OnePlus 8 Series',
  'OnePlus 9 Series',
  'OnePlus 10 Series',
  'OnePlus 11 Series',
  'OnePlus 12 Series',
  'OnePlus 13 Series',
  'Nord Series',
  'Nord CE Series',
  'Nord N Series',
];



// POCO
export const pocoSeries = [
  'POCO F Series',
  'POCO X Series',
  'POCO M Series',
  'POCO C Series',
];

// ASUS
export const asusSeries = [
  'ROG Phone Series',
  'Zenfone Series',
];


// Add this export if it's missing
export const brandSeriesMap = {
  'Xiaomi': xiaomiSeries,
  'Redmi': xiaomiSeries,
  'Samsung': samsungSeries,
  'Vivo': [
    'V Series',
    'X Series',
    'Y Series',
    'T Series',
    'S Series',
    'iQOO Series',
    'NEX Series',
    'Z Series',
  ],
  'Oppo': [
    'Reno Series',
    'Find Series',
    'F Series',
    'A Series',
    'K Series',
    'R Series',
  ],
  'Realme': realmeSeries,
  'Motorola': motorolaSeries,
  'Lenovo': lenovoSeries,
  'Nokia': nokiaSeries,
  'Honor': honorSeries,
  'Google': pixelSeries,
  'Pixel': pixelSeries,
  'Infinix': infinixSeries,
  'Tecno': tecnoSeries,
  'Nothing': nothingSeries,
  'iPhone': appleSeries,
  'OnePlus': oneplusSeries,
  'POCO': pocoSeries,
  'ASUS': asusSeries,
};
