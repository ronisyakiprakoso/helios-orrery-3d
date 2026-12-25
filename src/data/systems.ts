export type TextureKind =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'lava'
  | 'rocky_warm'
  | 'rocky_cool'
  | 'ocean_world'
  | 'ice_world'
  | 'super_earth'
  | 'gas_warm'
  | 'gas_deep';

export interface MoonData {
  id: string;
  name: string;
  orbitRadius: number;
  visualRadius: number;
  orbitalPeriodDays: number;
  inclinationDeg: number;
  initialAngleDeg: number;
  colorHex: string;
  roughness: number;
}

export interface RingConfig {
  innerScale: number;
  outerScale: number;
  opacity: number;
  palette: 'saturn' | 'uranus' | 'dust';
  tiltOffsetDeg?: number;
}

export interface CelestialBodyData {
  id: string;
  name: string;
  classification: string;
  isStar?: boolean;
  /** Semi-major axis in AU (0 for star) */
  semiMajorAxisAU: number;
  /** Compressed visual semi-major axis in scene units */
  orreryRadius: number;
  /** Orbital eccentricity (0 = circular, < 1 = elliptical) */
  eccentricity: number;
  /** Orbital inclination relative to system plane (degrees) */
  inclinationDeg: number;
  /** Longitude of ascending node Ω (degrees) */
  longitudeAscendingNodeDeg: number;
  /** Argument of periapsis ω (degrees) */
  argumentPeriapsisDeg: number;
  /** Mean anomaly at epoch M0 (degrees) */
  meanAnomalyEpochDeg: number;
  /** Orbital period in Earth days */
  orbitalPeriodDays: number;
  /** Sidereal rotation period in hours (negative = retrograde) */
  rotationPeriodHours: number;
  /** Axial obliquity in degrees */
  axialTiltDeg: number;
  /** Visual sphere radius in scene units */
  visualRadius: number;
  /** Physical metrics */
  radiusEarth: number;
  massEarth: number;
  meanTempK: number;
  gravityG: number;
  inHabitableZone?: boolean;
  atmosphere: string;
  summary: string;
  discoveryYear?: string;
  textureKind: TextureKind;
  colorHex: string;
  atmosphereHex?: string;
  hasClouds?: boolean;
  cloudOpacity?: number;
  hasEmissiveNight?: 'cities' | 'lava';
  ring?: RingConfig;
  moons?: MoonData[];
}

export interface StarData {
  id: string;
  name: string;
  spectralType: string;
  temperatureK: number;
  luminositySolar: number;
  massSolar: number;
  radiusSolar: number;
  visualRadius: number;
  colorCoreHex: string;
  colorEdgeHex: string;
  colorCoronaHex: string;
  lightHex: string;
  summary: string;
  distanceLightYears: string;
}

export interface StarSystemData {
  id: 'solar' | 'trappist1' | 'kepler186' | 'cancri55';
  name: string;
  shortName: string;
  subtitle: string;
  distanceLightYears: string;
  star: StarData;
  /** Inner and outer radii of habitable zone in scene units */
  habZoneScene: [number, number];
  /** Inner and outer radii of habitable zone in AU */
  habZoneAU: [number, number];
  /** Optional asteroid/debris belt in scene units */
  asteroidBelt?: {
    innerRadius: number;
    outerRadius: number;
    count: number;
    tintHex: string;
  };
  /** Base days simulated per real second at 1× time scale */
  baseDaysPerSecond: number;
  /** Default camera overview distance & angle */
  overviewDistance: number;
  overviewElevationDeg: number;
  /** Outer armillary frame radius */
  frameRadius: number;
  /** Host star mass in solar masses for vis-viva equation */
  hostMassSolar: number;
  bodies: CelestialBodyData[];
}

export const STAR_SYSTEMS: StarSystemData[] = [
  {
    id: 'solar',
    name: 'Solar System',
    shortName: 'Sol',
    subtitle: 'G2V Yellow Dwarf · 8 Planets',
    distanceLightYears: '0 ly',
    hostMassSolar: 1.0,
    baseDaysPerSecond: 14,
    overviewDistance: 64,
    overviewElevationDeg: 32,
    frameRadius: 44,
    habZoneScene: [11.8, 17.6],
    habZoneAU: [0.95, 1.67],
    asteroidBelt: {
      innerRadius: 18.6,
      outerRadius: 21.8,
      count: 900,
      tintHex: '#8d877f',
    },
    star: {
      id: 'sol',
      name: 'Sun',
      spectralType: 'G2V',
      temperatureK: 5778,
      luminositySolar: 1.0,
      massSolar: 1.0,
      radiusSolar: 1.0,
      visualRadius: 3.1,
      colorCoreHex: '#fff4d6',
      colorEdgeHex: '#f59e0b',
      colorCoronaHex: '#ffb347',
      lightHex: '#ffeed2',
      distanceLightYears: '0.000016 ly',
      summary:
        'A middle-aged main-sequence G-type star containing 99.86% of the Solar System’s mass, radiating energy via core hydrogen fusion.',
    },
    bodies: [
      {
        id: 'mercury',
        name: 'Mercury',
        classification: 'Terrestrial',
        semiMajorAxisAU: 0.387,
        orreryRadius: 6.4,
        eccentricity: 0.2056,
        inclinationDeg: 7.0,
        longitudeAscendingNodeDeg: 48.3,
        argumentPeriapsisDeg: 29.1,
        meanAnomalyEpochDeg: 174.8,
        orbitalPeriodDays: 87.97,
        rotationPeriodHours: 1407.6,
        axialTiltDeg: 0.03,
        visualRadius: 0.42,
        radiusEarth: 0.383,
        massEarth: 0.055,
        meanTempK: 440,
        gravityG: 0.38,
        atmosphere: 'Trace exosphere (O₂, Na, H₂)',
        summary:
          'Fastest orbiting planet in the Solar System with the highest eccentricity and dramatic thermal swings between day and night.',
        textureKind: 'mercury',
        colorHex: '#a19b93',
      },
      {
        id: 'venus',
        name: 'Venus',
        classification: 'Terrestrial',
        semiMajorAxisAU: 0.723,
        orreryRadius: 9.2,
        eccentricity: 0.0068,
        inclinationDeg: 3.39,
        longitudeAscendingNodeDeg: 76.7,
        argumentPeriapsisDeg: 54.9,
        meanAnomalyEpochDeg: 50.1,
        orbitalPeriodDays: 224.7,
        rotationPeriodHours: -5832.5,
        axialTiltDeg: 177.36,
        visualRadius: 0.72,
        radiusEarth: 0.949,
        massEarth: 0.815,
        meanTempK: 737,
        gravityG: 0.9,
        atmosphere: '96.5% CO₂, 3.5% N₂ (92 bar)',
        summary:
          'Shrouded in reflective sulfuric acid clouds and locked in a runaway greenhouse state; spins slowly backwards relative to its orbit.',
        textureKind: 'venus',
        colorHex: '#d8b67c',
        atmosphereHex: '#e7c27d',
        hasClouds: true,
        cloudOpacity: 0.55,
      },
      {
        id: 'earth',
        name: 'Earth',
        classification: 'Terrestrial',
        semiMajorAxisAU: 1.0,
        orreryRadius: 12.8,
        eccentricity: 0.0167,
        inclinationDeg: 0.0,
        longitudeAscendingNodeDeg: -11.3,
        argumentPeriapsisDeg: 114.2,
        meanAnomalyEpochDeg: 358.6,
        orbitalPeriodDays: 365.256,
        rotationPeriodHours: 23.93,
        axialTiltDeg: 23.44,
        visualRadius: 0.78,
        radiusEarth: 1.0,
        massEarth: 1.0,
        meanTempK: 288,
        gravityG: 1.0,
        inHabitableZone: true,
        atmosphere: '78% N₂, 21% O₂, 1% Ar',
        summary:
          'Densest planet in the Solar System, maintaining liquid surface oceans beneath a protective magnetosphere and nitrogen-oxygen atmosphere.',
        textureKind: 'earth',
        colorHex: '#4f8fd4',
        atmosphereHex: '#63b3ff',
        hasClouds: true,
        cloudOpacity: 0.65,
        hasEmissiveNight: 'cities',
        moons: [
          {
            id: 'moon',
            name: 'Moon',
            orbitRadius: 1.55,
            visualRadius: 0.19,
            orbitalPeriodDays: 27.32,
            inclinationDeg: 5.14,
            initialAngleDeg: 40,
            colorHex: '#b9b8b4',
            roughness: 0.92,
          },
        ],
      },
      {
        id: 'mars',
        name: 'Mars',
        classification: 'Terrestrial',
        semiMajorAxisAU: 1.524,
        orreryRadius: 16.4,
        eccentricity: 0.0934,
        inclinationDeg: 1.85,
        longitudeAscendingNodeDeg: 49.6,
        argumentPeriapsisDeg: 286.5,
        meanAnomalyEpochDeg: 19.4,
        orbitalPeriodDays: 686.98,
        rotationPeriodHours: 24.62,
        axialTiltDeg: 25.19,
        visualRadius: 0.56,
        radiusEarth: 0.532,
        massEarth: 0.107,
        meanTempK: 210,
        gravityG: 0.38,
        inHabitableZone: true,
        atmosphere: '95% CO₂, 2.7% N₂ (0.006 bar)',
        summary:
          'Iron-oxide desert world hosting Olympus Mons, polar water-ice caps, and a noticeably eccentric orbit near the outer habitable edge.',
        textureKind: 'mars',
        colorHex: '#c96f4b',
        atmosphereHex: '#d9865f',
        moons: [
          {
            id: 'phobos',
            name: 'Phobos',
            orbitRadius: 0.96,
            visualRadius: 0.08,
            orbitalPeriodDays: 7.5,
            inclinationDeg: 1.1,
            initialAngleDeg: 120,
            colorHex: '#8d7f74',
            roughness: 0.95,
          },
          {
            id: 'deimos',
            name: 'Deimos',
            orbitRadius: 1.32,
            visualRadius: 0.06,
            orbitalPeriodDays: 18.0,
            inclinationDeg: 1.8,
            initialAngleDeg: 280,
            colorHex: '#9d9084',
            roughness: 0.95,
          },
        ],
      },
      {
        id: 'jupiter',
        name: 'Jupiter',
        classification: 'Gas Giant',
        semiMajorAxisAU: 5.204,
        orreryRadius: 24.8,
        eccentricity: 0.0489,
        inclinationDeg: 1.3,
        longitudeAscendingNodeDeg: 100.5,
        argumentPeriapsisDeg: 273.9,
        meanAnomalyEpochDeg: 20.0,
        orbitalPeriodDays: 4332.59,
        rotationPeriodHours: 9.93,
        axialTiltDeg: 3.13,
        visualRadius: 1.95,
        radiusEarth: 11.21,
        massEarth: 317.8,
        meanTempK: 165,
        gravityG: 2.53,
        atmosphere: '90% H₂, 10% He',
        summary:
          'Largest planet in the system, banded by rapid zonal jets and anticyclonic storms including the Great Red Spot, sculpted by four Galilean moons.',
        textureKind: 'jupiter',
        colorHex: '#d1a87e',
        atmosphereHex: '#cfa67a',
        moons: [
          {
            id: 'io',
            name: 'Io',
            orbitRadius: 2.75,
            visualRadius: 0.14,
            orbitalPeriodDays: 14.2,
            inclinationDeg: 0.05,
            initialAngleDeg: 20,
            colorHex: '#d9b859',
            roughness: 0.85,
          },
          {
            id: 'europa',
            name: 'Europa',
            orbitRadius: 3.25,
            visualRadius: 0.12,
            orbitalPeriodDays: 24.8,
            inclinationDeg: 0.47,
            initialAngleDeg: 140,
            colorHex: '#d6d0c4',
            roughness: 0.4,
          },
          {
            id: 'ganymede',
            name: 'Ganymede',
            orbitRadius: 3.85,
            visualRadius: 0.19,
            orbitalPeriodDays: 42.1,
            inclinationDeg: 0.2,
            initialAngleDeg: 235,
            colorHex: '#9d9284',
            roughness: 0.82,
          },
          {
            id: 'callisto',
            name: 'Callisto',
            orbitRadius: 4.5,
            visualRadius: 0.16,
            orbitalPeriodDays: 68.5,
            inclinationDeg: 0.19,
            initialAngleDeg: 315,
            colorHex: '#6c665d',
            roughness: 0.9,
          },
        ],
      },
      {
        id: 'saturn',
        name: 'Saturn',
        classification: 'Gas Giant',
        semiMajorAxisAU: 9.582,
        orreryRadius: 31.6,
        eccentricity: 0.0565,
        inclinationDeg: 2.49,
        longitudeAscendingNodeDeg: 113.7,
        argumentPeriapsisDeg: 339.4,
        meanAnomalyEpochDeg: 317.0,
        orbitalPeriodDays: 10759.22,
        rotationPeriodHours: 10.66,
        axialTiltDeg: 26.73,
        visualRadius: 1.62,
        radiusEarth: 9.45,
        massEarth: 95.16,
        meanTempK: 134,
        gravityG: 1.07,
        atmosphere: '96% H₂, 3.2% He',
        summary:
          'Ringed gas giant encircled by vast water-ice ring bands separated by the Cassini Division, orbited by haze-wrapped Titan.',
        textureKind: 'saturn',
        colorHex: '#dcc69c',
        atmosphereHex: '#dfd0a8',
        ring: {
          innerScale: 1.32,
          outerScale: 2.48,
          opacity: 0.92,
          palette: 'saturn',
        },
        moons: [
          {
            id: 'enceladus',
            name: 'Enceladus',
            orbitRadius: 4.25,
            visualRadius: 0.1,
            orbitalPeriodDays: 22,
            inclinationDeg: 0.1,
            initialAngleDeg: 65,
            colorHex: '#dce4ea',
            roughness: 0.35,
          },
          {
            id: 'titan',
            name: 'Titan',
            orbitRadius: 5.05,
            visualRadius: 0.21,
            orbitalPeriodDays: 56,
            inclinationDeg: 0.35,
            initialAngleDeg: 210,
            colorHex: '#d49d56',
            roughness: 0.72,
          },
        ],
      },
      {
        id: 'uranus',
        name: 'Uranus',
        classification: 'Ice Giant',
        semiMajorAxisAU: 19.201,
        orreryRadius: 36.8,
        eccentricity: 0.0457,
        inclinationDeg: 0.77,
        longitudeAscendingNodeDeg: 74.0,
        argumentPeriapsisDeg: 96.9,
        meanAnomalyEpochDeg: 142.2,
        orbitalPeriodDays: 30688.5,
        rotationPeriodHours: -17.24,
        axialTiltDeg: 97.77,
        visualRadius: 1.05,
        radiusEarth: 4.01,
        massEarth: 14.54,
        meanTempK: 76,
        gravityG: 0.89,
        atmosphere: '83% H₂, 15% He, 2.3% CH₄',
        summary:
          'Extreme-obliquity ice giant rolling sideways along its orbit with faint dark rings and a calm cyan methane haze.',
        textureKind: 'uranus',
        colorHex: '#84c9d3',
        atmosphereHex: '#92dce6',
        ring: {
          innerScale: 1.48,
          outerScale: 1.88,
          opacity: 0.48,
          palette: 'uranus',
        },
      },
      {
        id: 'neptune',
        name: 'Neptune',
        classification: 'Ice Giant',
        semiMajorAxisAU: 30.047,
        orreryRadius: 41.2,
        eccentricity: 0.0113,
        inclinationDeg: 1.77,
        longitudeAscendingNodeDeg: 131.8,
        argumentPeriapsisDeg: 273.2,
        meanAnomalyEpochDeg: 256.2,
        orbitalPeriodDays: 60182,
        rotationPeriodHours: 16.11,
        axialTiltDeg: 28.32,
        visualRadius: 1.0,
        radiusEarth: 3.88,
        massEarth: 17.15,
        meanTempK: 72,
        gravityG: 1.14,
        atmosphere: '80% H₂, 19% He, 1.5% CH₄',
        summary:
          'Outermost major planet, swept by supersonic winds exceeding 2,000 km/h across deep cobalt methane cloud decks.',
        textureKind: 'neptune',
        colorHex: '#436fd8',
        atmosphereHex: '#5c8cff',
        hasClouds: true,
        cloudOpacity: 0.3,
        moons: [
          {
            id: 'triton',
            name: 'Triton',
            orbitRadius: 2.05,
            visualRadius: 0.14,
            orbitalPeriodDays: -34,
            inclinationDeg: 22.0,
            initialAngleDeg: 15,
            colorHex: '#c8c0be',
            roughness: 0.65,
          },
        ],
      },
    ],
  },
  {
    id: 'trappist1',
    name: 'TRAPPIST-1',
    shortName: 'TRAPPIST-1',
    subtitle: 'M8V Ultra-Cool Dwarf · 7 Exoplanets',
    distanceLightYears: '40.66 ly',
    hostMassSolar: 0.0898,
    baseDaysPerSecond: 0.9,
    overviewDistance: 46,
    overviewElevationDeg: 34,
    frameRadius: 31,
    habZoneScene: [13.5, 23.0],
    habZoneAU: [0.028, 0.052],
    star: {
      id: 'trappist1-star',
      name: 'TRAPPIST-1',
      spectralType: 'M8V',
      temperatureK: 2566,
      luminositySolar: 0.00055,
      massSolar: 0.0898,
      radiusSolar: 0.119,
      visualRadius: 2.9,
      colorCoreHex: '#ffcf9e',
      colorEdgeHex: '#c73a1f',
      colorCoronaHex: '#e05336',
      lightHex: '#ffbfa3',
      distanceLightYears: '40.66 ly',
      summary:
        'An ultra-cool red dwarf slightly larger than Jupiter located in Aquarius, hosting seven compact resonant Earth-sized worlds.',
    },
    bodies: [
      {
        id: 't1-b',
        name: 'TRAPPIST-1b',
        classification: 'Hot Terrestrial',
        semiMajorAxisAU: 0.01154,
        orreryRadius: 6.2,
        eccentricity: 0.0062,
        inclinationDeg: 0.35,
        longitudeAscendingNodeDeg: 0,
        argumentPeriapsisDeg: 12,
        meanAnomalyEpochDeg: 40,
        orbitalPeriodDays: 1.51,
        rotationPeriodHours: 36.24,
        axialTiltDeg: 0.1,
        visualRadius: 0.85,
        radiusEarth: 1.116,
        massEarth: 1.374,
        meanTempK: 400,
        gravityG: 1.1,
        atmosphere: 'Thin / likely bare silicate crust',
        summary:
          'Innermost tidally locked world bathed in intense infrared flux; JWST thermal emission favors bare heated basalt.',
        discoveryYear: '2016',
        textureKind: 'rocky_warm',
        colorHex: '#b36b4a',
        atmosphereHex: '#d97648',
        hasEmissiveNight: 'lava',
      },
      {
        id: 't1-c',
        name: 'TRAPPIST-1c',
        classification: 'Hot Terrestrial',
        semiMajorAxisAU: 0.0158,
        orreryRadius: 8.8,
        eccentricity: 0.0065,
        inclinationDeg: 0.22,
        longitudeAscendingNodeDeg: 25,
        argumentPeriapsisDeg: 48,
        meanAnomalyEpochDeg: 145,
        orbitalPeriodDays: 2.42,
        rotationPeriodHours: 58.1,
        axialTiltDeg: 0.1,
        visualRadius: 0.82,
        radiusEarth: 1.097,
        massEarth: 1.308,
        meanTempK: 342,
        gravityG: 1.09,
        atmosphere: 'Tenuous or absent CO₂',
        summary:
          'Dense rocky sibling of similar size to Venus, completing a full orbit around its red dwarf in just under two and a half days.',
        discoveryYear: '2016',
        textureKind: 'venus',
        colorHex: '#b9936d',
        atmosphereHex: '#cf9e6e',
      },
      {
        id: 't1-d',
        name: 'TRAPPIST-1d',
        classification: 'Sub-Earth',
        semiMajorAxisAU: 0.02227,
        orreryRadius: 11.7,
        eccentricity: 0.0084,
        inclinationDeg: 0.11,
        longitudeAscendingNodeDeg: 60,
        argumentPeriapsisDeg: 95,
        meanAnomalyEpochDeg: 245,
        orbitalPeriodDays: 4.05,
        rotationPeriodHours: 97.2,
        axialTiltDeg: 0.2,
        visualRadius: 0.64,
        radiusEarth: 0.788,
        massEarth: 0.388,
        meanTempK: 288,
        gravityG: 0.62,
        atmosphere: 'Possible compact volatile envelope',
        summary:
          'Lightweight terminator-zone world perched just inside the inner edge of the star’s classical habitable band.',
        discoveryYear: '2016',
        textureKind: 'rocky_warm',
        colorHex: '#a57c68',
        atmosphereHex: '#d4a383',
      },
      {
        id: 't1-e',
        name: 'TRAPPIST-1e',
        classification: 'Temperate Rocky',
        semiMajorAxisAU: 0.02925,
        orreryRadius: 15.0,
        eccentricity: 0.0051,
        inclinationDeg: 0.18,
        longitudeAscendingNodeDeg: 110,
        argumentPeriapsisDeg: 18,
        meanAnomalyEpochDeg: 20,
        orbitalPeriodDays: 6.1,
        rotationPeriodHours: 146.4,
        axialTiltDeg: 0.1,
        visualRadius: 0.76,
        radiusEarth: 0.92,
        massEarth: 0.692,
        meanTempK: 251,
        gravityG: 0.82,
        inHabitableZone: true,
        atmosphere: 'Candidate N₂ / CO₂ ocean world',
        summary:
          'Prime astrobiology target with an iron-rich interior and equilibrium irradiance closest to Earth inside the resonant habitable zone.',
        discoveryYear: '2017',
        textureKind: 'ocean_world',
        colorHex: '#3f7ab8',
        atmosphereHex: '#6cb2ff',
        hasClouds: true,
        cloudOpacity: 0.52,
      },
      {
        id: 't1-f',
        name: 'TRAPPIST-1f',
        classification: 'Water / Ice World',
        semiMajorAxisAU: 0.03849,
        orreryRadius: 18.6,
        eccentricity: 0.0101,
        inclinationDeg: 0.25,
        longitudeAscendingNodeDeg: 145,
        argumentPeriapsisDeg: 70,
        meanAnomalyEpochDeg: 185,
        orbitalPeriodDays: 9.21,
        rotationPeriodHours: 221.0,
        axialTiltDeg: 0.1,
        visualRadius: 0.8,
        radiusEarth: 1.045,
        massEarth: 1.039,
        meanTempK: 219,
        gravityG: 0.95,
        inHabitableZone: true,
        atmosphere: 'Dense CO₂ / H₂O candidate',
        summary:
          'Slightly larger than Earth, potentially holding a global subsurface or substellar liquid ocean bordered by glacial hemispheres.',
        discoveryYear: '2017',
        textureKind: 'super_earth',
        colorHex: '#5e95b5',
        atmosphereHex: '#89c7eb',
        hasClouds: true,
        cloudOpacity: 0.45,
      },
      {
        id: 't1-g',
        name: 'TRAPPIST-1g',
        classification: 'Temperate Super-Earth',
        semiMajorAxisAU: 0.04683,
        orreryRadius: 22.1,
        eccentricity: 0.0021,
        inclinationDeg: 0.09,
        longitudeAscendingNodeDeg: 210,
        argumentPeriapsisDeg: 155,
        meanAnomalyEpochDeg: 310,
        orbitalPeriodDays: 12.35,
        rotationPeriodHours: 296.4,
        axialTiltDeg: 0.1,
        visualRadius: 0.88,
        radiusEarth: 1.129,
        massEarth: 1.321,
        meanTempK: 199,
        gravityG: 1.04,
        inHabitableZone: true,
        atmosphere: 'Possible thick greenhouse mantle',
        summary:
          'Largest planet in the TRAPPIST-1 chain, receiving slightly less starlight than Mars yet capable of surface warmth with CO₂ trapping.',
        discoveryYear: '2017',
        textureKind: 'rocky_cool',
        colorHex: '#6c8798',
        atmosphereHex: '#7aa7c7',
        hasClouds: true,
        cloudOpacity: 0.35,
      },
      {
        id: 't1-h',
        name: 'TRAPPIST-1h',
        classification: 'Cryogenic Terrestrial',
        semiMajorAxisAU: 0.06189,
        orreryRadius: 26.8,
        eccentricity: 0.0057,
        inclinationDeg: 0.32,
        longitudeAscendingNodeDeg: 280,
        argumentPeriapsisDeg: 210,
        meanAnomalyEpochDeg: 95,
        orbitalPeriodDays: 18.77,
        rotationPeriodHours: 450.5,
        axialTiltDeg: 0.15,
        visualRadius: 0.62,
        radiusEarth: 0.755,
        massEarth: 0.326,
        meanTempK: 173,
        gravityG: 0.57,
        atmosphere: 'Frozen volatiles / frost crust',
        summary:
          'Outermost sentinel locking the resonant chain together, likely encrusted in water and nitrogen ice beyond the frost line.',
        discoveryYear: '2017',
        textureKind: 'ice_world',
        colorHex: '#9bb4c8',
        atmosphereHex: '#b8d7f0',
      },
    ],
  },
  {
    id: 'kepler186',
    name: 'Kepler-186',
    shortName: 'Kepler-186',
    subtitle: 'M1V Red Dwarf · 5 Exoplanets',
    distanceLightYears: '582 ly',
    hostMassSolar: 0.544,
    baseDaysPerSecond: 6,
    overviewDistance: 50,
    overviewElevationDeg: 32,
    frameRadius: 34,
    habZoneScene: [21.5, 29.5],
    habZoneAU: [0.23, 0.45],
    asteroidBelt: {
      innerRadius: 17.5,
      outerRadius: 19.6,
      count: 420,
      tintHex: '#7d7a80',
    },
    star: {
      id: 'kepler186-star',
      name: 'Kepler-186',
      spectralType: 'M1V',
      temperatureK: 3755,
      luminositySolar: 0.055,
      massSolar: 0.544,
      radiusSolar: 0.523,
      visualRadius: 3.1,
      colorCoreHex: '#ffe0b3',
      colorEdgeHex: '#dc5d26',
      colorCoronaHex: '#ff7f3b',
      lightHex: '#ffd1ab',
      distanceLightYears: '582 ly',
      summary:
        'A cool orange-red dwarf in Cygnus roughly half the mass of the Sun, notable for hosting the first validated Earth-sized habitable-zone exoplanet.',
    },
    bodies: [
      {
        id: 'k186-b',
        name: 'Kepler-186b',
        classification: 'Hot Rocky',
        semiMajorAxisAU: 0.0378,
        orreryRadius: 6.8,
        eccentricity: 0.02,
        inclinationDeg: 0.4,
        longitudeAscendingNodeDeg: 20,
        argumentPeriapsisDeg: 40,
        meanAnomalyEpochDeg: 10,
        orbitalPeriodDays: 3.89,
        rotationPeriodHours: 93.3,
        axialTiltDeg: 1.0,
        visualRadius: 0.72,
        radiusEarth: 1.07,
        massEarth: 1.24,
        meanTempK: 579,
        gravityG: 1.08,
        atmosphere: 'Stripped / silicate vapor trace',
        summary:
          'Scorched inner rocky world circling Kepler-186 every 3.9 days with a molten terminator facing the star.',
        discoveryYear: '2014',
        textureKind: 'lava',
        colorHex: '#a34832',
        atmosphereHex: '#e0673a',
        hasEmissiveNight: 'lava',
      },
      {
        id: 'k186-c',
        name: 'Kepler-186c',
        classification: 'Hot Super-Earth',
        semiMajorAxisAU: 0.0574,
        orreryRadius: 9.8,
        eccentricity: 0.03,
        inclinationDeg: 0.28,
        longitudeAscendingNodeDeg: 75,
        argumentPeriapsisDeg: 110,
        meanAnomalyEpochDeg: 135,
        orbitalPeriodDays: 7.27,
        rotationPeriodHours: 174.5,
        axialTiltDeg: 1.5,
        visualRadius: 0.85,
        radiusEarth: 1.25,
        massEarth: 2.1,
        meanTempK: 470,
        gravityG: 1.34,
        atmosphere: 'Dense volcanic haze',
        summary:
          'Super-Earth scorched by strong stellar irradiation inside the warm inner orbit cluster.',
        discoveryYear: '2014',
        textureKind: 'rocky_warm',
        colorHex: '#b8764f',
        atmosphereHex: '#d99364',
      },
      {
        id: 'k186-d',
        name: 'Kepler-186d',
        classification: 'Warm Super-Earth',
        semiMajorAxisAU: 0.0861,
        orreryRadius: 12.9,
        eccentricity: 0.025,
        inclinationDeg: 0.22,
        longitudeAscendingNodeDeg: 130,
        argumentPeriapsisDeg: 190,
        meanAnomalyEpochDeg: 250,
        orbitalPeriodDays: 13.34,
        rotationPeriodHours: 320.1,
        axialTiltDeg: 2.0,
        visualRadius: 0.96,
        radiusEarth: 1.4,
        massEarth: 2.54,
        meanTempK: 384,
        gravityG: 1.3,
        atmosphere: 'Heavy greenhouse envelope',
        summary:
          'Largest planet in the Kepler-186 family, situated just inside a wide gap before the outer habitable-zone world.',
        discoveryYear: '2014',
        textureKind: 'venus',
        colorHex: '#c9a06a',
        atmosphereHex: '#e0b77b',
        hasClouds: true,
        cloudOpacity: 0.45,
      },
      {
        id: 'k186-e',
        name: 'Kepler-186e',
        classification: 'Warm Super-Earth',
        semiMajorAxisAU: 0.1216,
        orreryRadius: 16.0,
        eccentricity: 0.035,
        inclinationDeg: 0.16,
        longitudeAscendingNodeDeg: 225,
        argumentPeriapsisDeg: 65,
        meanAnomalyEpochDeg: 330,
        orbitalPeriodDays: 22.41,
        rotationPeriodHours: 537.8,
        axialTiltDeg: 1.8,
        visualRadius: 0.87,
        radiusEarth: 1.27,
        massEarth: 2.15,
        meanTempK: 322,
        gravityG: 1.33,
        atmosphere: 'Humid steam / CO₂ candidate',
        summary:
          'Marks the outer boundary of the tight inner group, separated from Kepler-186f by a wide dynamic gap.',
        discoveryYear: '2014',
        textureKind: 'super_earth',
        colorHex: '#948d72',
        atmosphereHex: '#b8aa8a',
        hasClouds: true,
        cloudOpacity: 0.35,
      },
      {
        id: 'k186-f',
        name: 'Kepler-186f',
        classification: 'Habitable-Zone Rocky',
        semiMajorAxisAU: 0.432,
        orreryRadius: 25.8,
        eccentricity: 0.04,
        inclinationDeg: 0.12,
        longitudeAscendingNodeDeg: 40,
        argumentPeriapsisDeg: 180,
        meanAnomalyEpochDeg: 65,
        orbitalPeriodDays: 129.94,
        rotationPeriodHours: 28.0,
        axialTiltDeg: 14.0,
        visualRadius: 0.9,
        radiusEarth: 1.17,
        massEarth: 1.44,
        meanTempK: 188,
        gravityG: 1.05,
        inHabitableZone: true,
        atmosphere: 'Potentially thick CO₂ / N₂',
        summary:
          'First validated Earth-sized planet discovered in a star’s habitable zone, bathed in dim crimson daylight roughly one-third as bright as Earth’s noon.',
        discoveryYear: '2014',
        textureKind: 'ocean_world',
        colorHex: '#4b7fa3',
        atmosphereHex: '#7cb7d9',
        hasClouds: true,
        cloudOpacity: 0.55,
      },
    ],
  },
  {
    id: 'cancri55',
    name: '55 Cancri',
    shortName: '55 Cancri',
    subtitle: 'G8V Binary Primary · 5 Exoplanets',
    distanceLightYears: '41.06 ly',
    hostMassSolar: 0.905,
    baseDaysPerSecond: 10,
    overviewDistance: 56,
    overviewElevationDeg: 30,
    frameRadius: 38,
    habZoneScene: [19.8, 26.8],
    habZoneAU: [0.68, 1.18],
    star: {
      id: 'cancri55-star',
      name: '55 Cancri A',
      spectralType: 'G8V',
      temperatureK: 5196,
      luminositySolar: 0.582,
      massSolar: 0.905,
      radiusSolar: 0.943,
      visualRadius: 3.1,
      colorCoreHex: '#fff0c7',
      colorEdgeHex: '#ee8f29',
      colorCoronaHex: '#ffaa4a',
      lightHex: '#ffe3bd',
      distanceLightYears: '41.06 ly',
      summary:
        'A metal-rich yellow-orange dwarf in Cancer (Copernicus), renowned for its extreme ultra-short-period lava super-Earth Janssen.',
    },
    bodies: [
      {
        id: 'c55-e',
        name: '55 Cancri e (Janssen)',
        classification: 'Lava Super-Earth',
        semiMajorAxisAU: 0.01544,
        orreryRadius: 6.2,
        eccentricity: 0.05,
        inclinationDeg: 8.5,
        longitudeAscendingNodeDeg: 25,
        argumentPeriapsisDeg: 55,
        meanAnomalyEpochDeg: 10,
        orbitalPeriodDays: 0.7365,
        rotationPeriodHours: 17.68,
        axialTiltDeg: 0.5,
        visualRadius: 0.92,
        radiusEarth: 1.875,
        massEarth: 7.99,
        meanTempK: 2573,
        gravityG: 2.27,
        atmosphere: 'Silicate vapor / CO / CO₂',
        summary:
          'Skims dangerously close to Copernicus in a 17.7-hour orbit, maintaining a global molten magma ocean hotter than many brown dwarfs.',
        discoveryYear: '2004',
        textureKind: 'lava',
        colorHex: '#d9532b',
        atmosphereHex: '#ff7838',
        hasEmissiveNight: 'lava',
      },
      {
        id: 'c55-b',
        name: '55 Cancri b (Galileo)',
        classification: 'Hot Gas Giant',
        semiMajorAxisAU: 0.1152,
        orreryRadius: 11.4,
        eccentricity: 0.01,
        inclinationDeg: 1.2,
        longitudeAscendingNodeDeg: 90,
        argumentPeriapsisDeg: 110,
        meanAnomalyEpochDeg: 155,
        orbitalPeriodDays: 14.65,
        rotationPeriodHours: 35.0,
        axialTiltDeg: 2.0,
        visualRadius: 1.48,
        radiusEarth: 9.2,
        massEarth: 263.9,
        meanTempK: 750,
        gravityG: 3.12,
        atmosphere: 'H₂ / He / sodium haze',
        summary:
          'Close-in hot Jupiter roughly 0.83 times Jupiter’s mass, heated into a billowing golden-umber atmospheric shroud.',
        discoveryYear: '1996',
        textureKind: 'gas_warm',
        colorHex: '#c98a52',
        atmosphereHex: '#ebaa63',
      },
      {
        id: 'c55-c',
        name: '55 Cancri c (Brahe)',
        classification: 'Warm Saturn',
        semiMajorAxisAU: 0.2413,
        orreryRadius: 16.8,
        eccentricity: 0.06,
        inclinationDeg: 1.8,
        longitudeAscendingNodeDeg: 165,
        argumentPeriapsisDeg: 220,
        meanAnomalyEpochDeg: 245,
        orbitalPeriodDays: 44.4,
        rotationPeriodHours: 14.5,
        axialTiltDeg: 11.0,
        visualRadius: 1.18,
        radiusEarth: 6.8,
        massEarth: 54.5,
        meanTempK: 520,
        gravityG: 1.18,
        atmosphere: 'H₂ / He / silicate clouds',
        summary:
          'Warm Saturn-class giant circling in near 3:1 orbital resonance with Galileo.',
        discoveryYear: '2002',
        textureKind: 'saturn',
        colorHex: '#cfa97a',
        atmosphereHex: '#e3be8d',
        ring: {
          innerScale: 1.32,
          outerScale: 1.98,
          opacity: 0.5,
          palette: 'dust',
        },
      },
      {
        id: 'c55-f',
        name: '55 Cancri f (Harriot)',
        classification: 'Temperate Gas Giant',
        semiMajorAxisAU: 0.788,
        orreryRadius: 23.4,
        eccentricity: 0.305,
        inclinationDeg: 2.2,
        longitudeAscendingNodeDeg: 215,
        argumentPeriapsisDeg: 140,
        meanAnomalyEpochDeg: 45,
        orbitalPeriodDays: 262.0,
        rotationPeriodHours: 12.2,
        axialTiltDeg: 18.0,
        visualRadius: 1.12,
        radiusEarth: 6.3,
        massEarth: 45.8,
        meanTempK: 282,
        gravityG: 1.15,
        inHabitableZone: true,
        atmosphere: 'H₂ / He / water-cloud decks',
        summary:
          'High-eccentricity giant dwelling right across the habitable zone; any massive exomoon orbiting Harriot could host liquid water.',
        discoveryYear: '2007',
        textureKind: 'ocean_world',
        colorHex: '#5b82ab',
        atmosphereHex: '#84aede',
        hasClouds: true,
        cloudOpacity: 0.42,
      },
      {
        id: 'c55-d',
        name: '55 Cancri d (Lipperhey)',
        classification: 'Super-Jupiter',
        semiMajorAxisAU: 5.503,
        orreryRadius: 33.4,
        eccentricity: 0.025,
        inclinationDeg: 0.9,
        longitudeAscendingNodeDeg: 310,
        argumentPeriapsisDeg: 270,
        meanAnomalyEpochDeg: 300,
        orbitalPeriodDays: 4825,
        rotationPeriodHours: 10.1,
        axialTiltDeg: 5.0,
        visualRadius: 1.82,
        radiusEarth: 11.8,
        massEarth: 1232,
        meanTempK: 108,
        gravityG: 8.85,
        atmosphere: 'H₂ / He / ammonia bands',
        summary:
          'Massive outer super-Jupiter nearly four times Jupiter’s mass, anchoring the long-period architecture of the 55 Cancri system.',
        discoveryYear: '2002',
        textureKind: 'gas_deep',
        colorHex: '#7d8fa8',
        atmosphereHex: '#9cb2cf',
        ring: {
          innerScale: 1.28,
          outerScale: 1.72,
          opacity: 0.35,
          palette: 'uranus',
        },
      },
    ],
  },
];

export interface OrbitalState {
  /** Scene coordinates (x, y, z) */
  x: number;
  y: number;
  z: number;
  /** True anomaly in radians */
  trueAnomalyRad: number;
  /** Current distance from star in AU */
  radiusAU: number;
  /** Instantaneous orbital velocity in km/s (vis-viva equation) */
  velocityKmS: number;
  /** Mean anomaly in radians */
  meanAnomalyRad: number;
}

const DEG2RAD = Math.PI / 180;
const TWO_PI = Math.PI * 2;
/** Earth mean orbital speed in km/s for scaling vis-viva equation */
const EARTH_V_KMS = 29.7847;

/**
 * Solve Kepler's equation M = E - e sin(E) via Newton-Raphson iterations
 * and compute 3D scene coordinates + physical telemetry.
 */
export function computeKeplerState(
  body: CelestialBodyData,
  hostMassSolar: number,
  elapsedDays: number,
  out: OrbitalState,
): OrbitalState {
  if (body.isStar || body.orreryRadius === 0 || body.orbitalPeriodDays === 0) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    out.trueAnomalyRad = 0;
    out.radiusAU = 0;
    out.velocityKmS = 0;
    out.meanAnomalyRad = 0;
    return out;
  }

  const n = TWO_PI / body.orbitalPeriodDays;
  let M = body.meanAnomalyEpochDeg * DEG2RAD + n * elapsedDays;
  M = ((M % TWO_PI) + TWO_PI) % TWO_PI;

  const e = body.eccentricity;
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 4; i++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / fp;
  }

  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusE2 = Math.sqrt(Math.max(0.0001, 1 - e * e));

  const trueAnomaly = Math.atan2(sqrtOneMinusE2 * sinE, cosE - e);

  // Scene coordinates in orbital plane (focal point at origin)
  const rScene = body.orreryRadius * (1 - e * cosE);
  const xOrb = rScene * Math.cos(trueAnomaly);
  const zOrb = -rScene * Math.sin(trueAnomaly);

  // Rotate by argument of periapsis (ω), inclination (i), ascending node (Ω)
  const w = body.argumentPeriapsisDeg * DEG2RAD;
  const inc = body.inclinationDeg * DEG2RAD;
  const Om = body.longitudeAscendingNodeDeg * DEG2RAD;

  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);
  const cosO = Math.cos(Om);
  const sinO = Math.sin(Om);

  // ω rotation around Y
  const x1 = xOrb * cosW - zOrb * sinW;
  const z1 = xOrb * sinW + zOrb * cosW;

  // i rotation around X
  const y2 = z1 * sinI;
  const z2 = z1 * cosI;

  // Ω rotation around Y
  out.x = x1 * cosO - z2 * sinO;
  out.y = y2;
  out.z = x1 * sinO + z2 * cosO;

  // Real physical radius in AU & vis-viva orbital velocity in km/s
  const rAU = body.semiMajorAxisAU * (1 - e * cosE);
  out.radiusAU = rAU;
  out.velocityKmS =
    EARTH_V_KMS * Math.sqrt(Math.max(0, hostMassSolar * (2 / rAU - 1 / body.semiMajorAxisAU)));
  out.trueAnomalyRad = ((trueAnomaly % TWO_PI) + TWO_PI) % TWO_PI;
  out.meanAnomalyRad = M;
  return out;
}

/** Generate closed elliptical orbit points in 3D scene space */
export function buildOrbitCurvePoints(
  body: CelestialBodyData,
  segments = 160,
): Float32Array {
  const positions = new Float32Array((segments + 1) * 3);
  const e = body.eccentricity;
  const a = body.orreryRadius;
  const b = a * Math.sqrt(Math.max(0.0001, 1 - e * e));
  const w = body.argumentPeriapsisDeg * DEG2RAD;
  const inc = body.inclinationDeg * DEG2RAD;
  const Om = body.longitudeAscendingNodeDeg * DEG2RAD;

  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);
  const cosO = Math.cos(Om);
  const sinO = Math.sin(Om);

  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * TWO_PI;
    const xOrb = a * (Math.cos(E) - e);
    const zOrb = -b * Math.sin(E);

    const x1 = xOrb * cosW - zOrb * sinW;
    const z1 = xOrb * sinW + zOrb * cosW;
    const y2 = z1 * sinI;
    const z2 = z1 * cosI;

    positions[i * 3] = x1 * cosO - z2 * sinO;
    positions[i * 3 + 1] = y2;
    positions[i * 3 + 2] = x1 * sinO + z2 * cosO;
  }
  return positions;
}

export function formatTimeRate(daysPerSecond: number): string {
  const abs = Math.abs(daysPerSecond);
  if (abs < 1 / 24) return `${(abs * 1440).toFixed(0)} min/s`;
  if (abs < 1) return `${(abs * 24).toFixed(1)} hr/s`;
  if (abs < 60) return `${abs.toFixed(1)} d/s`;
  if (abs < 365.25) return `${(abs / 30.44).toFixed(1)} mo/s`;
  return `${(abs / 365.25).toFixed(2)} yr/s`;
}
