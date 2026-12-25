import type { LearnLang } from './education';

export interface InteriorLayer {
  name: { id: string; en: string };
  /** Cumulative outer radius fraction (0..1, sorted largest to smallest when rendered) */
  radiusFraction: number;
  color: string;
  note: { id: string; en: string };
}

export interface GasComponent {
  formula: string;
  percent: number;
  color: string;
}

export interface BodyDossier {
  tagline: { id: string; en: string };
  surfaceNote: { id: string; en: string };
  missions: string[];
  highlightFact: { id: string; en: string };
  composition: GasComponent[];
  layers: InteriorLayer[];
  dayLengthLabel: { id: string; en: string };
}

export const BODY_DOSSIERS: Record<string, BodyDossier> = {
  // === SOLAR SYSTEM ===
  sol: {
    tagline: {
      id: 'Reaktor fusi raksasa penggerak seluruh Tata Surya',
      en: 'A colossal fusion furnace powering the entire Solar System',
    },
    surfaceNote: {
      id: 'Plasma hidrogen & helium dengan suhu inti ~15 juta °C; bintik matahari tampak lebih gelap karena lebih dingin (~3.500 °C).',
      en: 'Hydrogen & helium plasma reaching ~15 million °C at the core; sunspots appear darker due to lower temperatures (~3,500 °C).',
    },
    missions: ['Parker Solar Probe', 'Solar Orbiter', 'SOHO', 'SDO'],
    highlightFact: {
      id: 'Setiap detik Matahari mengubah sekitar 600 juta ton hidrogen menjadi helium melalui fusi nuklir.',
      en: 'Every second the Sun fuses roughly 600 million tons of hydrogen into helium.',
    },
    composition: [
      { formula: 'H', percent: 73.5, color: '#f59e0b' },
      { formula: 'He', percent: 24.9, color: '#fbbf24' },
      { formula: 'O/C/Fe', percent: 1.6, color: '#94a3b8' },
    ],
    layers: [
      { name: { id: 'Fotosfer & Korona', en: 'Photosphere' }, radiusFraction: 1.0, color: '#f59e0b', note: { id: '~5.500 °C, memancarkan cahaya tampak', en: '~5,500 °C visible surface' } },
      { name: { id: 'Zona Konveksi', en: 'Convective Zone' }, radiusFraction: 0.9, color: '#ea580c', note: { id: 'Arus plasma panas naik-turun', en: 'Rising and sinking plasma currents' } },
      { name: { id: 'Zona Radiasi', en: 'Radiative Zone' }, radiusFraction: 0.7, color: '#fb923c', note: { id: 'Foton butuh ribuan tahun menembusnya', en: 'Photons scatter for thousands of years' } },
      { name: { id: 'Inti Fusi', en: 'Fusion Core' }, radiusFraction: 0.28, color: '#fef08a', note: { id: '~15 juta °C, pusat reaksi fusi', en: '~15M °C nuclear fusion core' } },
    ],
    dayLengthLabel: { id: '25 hari (ekuator)', en: '25 days (equator)' },
  },
  mercury: {
    tagline: {
      id: 'Planet terkecil dan pelari tercepat di orbit Tata Surya',
      en: 'The smallest and swiftest planet orbiting our Sun',
    },
    surfaceNote: {
      id: 'Permukaan penuh kawah mirip Bulan dengan perbedaan suhu siang (+430 °C) dan malam (−180 °C) paling ekstrem.',
      en: 'Heavily cratered basaltic terrain experiencing extreme swings between +430 °C days and −180 °C nights.',
    },
    missions: ['Mariner 10', 'MESSENGER', 'BepiColombo'],
    highlightFact: {
      id: 'Satu hari matahari penuh di Merkurius (176 hari Bumi) lebih lama dari satu tahunnya (88 hari)!',
      en: 'One full solar day on Mercury (176 Earth days) lasts twice as long as its year (88 days)!',
    },
    composition: [
      { formula: 'O₂', percent: 42, color: '#38bdf8' },
      { formula: 'Na', percent: 29, color: '#fbbf24' },
      { formula: 'H₂/He', percent: 29, color: '#94a3b8' },
    ],
    layers: [
      { name: { id: 'Kerak Silikat', en: 'Silicate Crust' }, radiusFraction: 1.0, color: '#9c948b', note: { id: 'Berbatu & penuh kawah tua', en: 'Ancient cratered rock' } },
      { name: { id: 'Mantel Tipis', en: 'Thin Mantle' }, radiusFraction: 0.9, color: '#786e65', note: { id: 'Hanya ~400 km tebalnya', en: 'Only ~400 km thick' } },
      { name: { id: 'Inti Besi Raksasa', en: 'Giant Iron Core' }, radiusFraction: 0.82, color: '#d97706', note: { id: 'Mencapai ~85% radius planet!', en: 'Spans ~85% of planet radius' } },
    ],
    dayLengthLabel: { id: '58,6 hari Bumi', en: '58.6 Earth days' },
  },
  venus: {
    tagline: {
      id: 'Saudara kembar Bumi dengan efek rumah kaca ekstrem',
      en: "Earth's twin trapped in a runaway greenhouse furnace",
    },
    surfaceNote: {
      id: 'Tekanan permukaan 92× Bumi (setara menyelam 900 meter di laut) di bawah awan tebal asam sulfat.',
      en: 'Crushing 92 bar surface pressure beneath thick sulfuric acid cloud decks, hot enough to melt lead.',
    },
    missions: ['Venera 13', 'Magellan', 'Akatsuki', 'VERITAS (akan datang)'],
    highlightFact: {
      id: 'Venus berotasi mundur (retrograde): di sana Matahari terbit di barat dan terbenam di timur.',
      en: 'Venus spins backwards (retrograde), so the Sun rises in the west and sets in the east.',
    },
    composition: [
      { formula: 'CO₂', percent: 96.5, color: '#f59e0b' },
      { formula: 'N₂', percent: 3.5, color: '#60a5fa' },
    ],
    layers: [
      { name: { id: 'Awan & Kerak', en: 'Crust & Clouds' }, radiusFraction: 1.0, color: '#d8b67c', note: { id: 'Dataran lava vulkanik luas', en: 'Volcanic basalt plains' } },
      { name: { id: 'Mantel Berbatu', en: 'Rocky Mantle' }, radiusFraction: 0.94, color: '#b45309', note: { id: 'Silikat panas & aktif', en: 'Hot convecting silicate' } },
      { name: { id: 'Inti Besi-Nikel', en: 'Iron-Nickel Core' }, radiusFraction: 0.52, color: '#fde047', note: { id: 'Sebagian cair', en: 'Partially molten core' } },
    ],
    dayLengthLabel: { id: '243 hari (retrograde)', en: '243 days (retrograde)' },
  },
  earth: {
    tagline: {
      id: 'Satu-satunya dunia yang diketahui menopang kehidupan',
      en: 'The only known world teeming with life and liquid oceans',
    },
    surfaceNote: {
      id: '71% permukaannya tertutup air cair, dilindungi medan magnet kuat dari angin Matahari dan lapisan ozon dari radiasi UV.',
      en: '71% covered in liquid water, shielded from solar wind by a dipole magnetosphere and UV radiation by ozone.',
    },
    missions: ['ISS', 'DSCOVR', 'Landsat', 'Sentinel'],
    highlightFact: {
      id: 'Bumi melaju ~107.000 km/jam mengelilingi Matahari sambil berputar pada kemiringan sumbu 23,4°.',
      en: 'Earth races at ~107,000 km/h around the Sun while spinning at a season-making 23.4° tilt.',
    },
    composition: [
      { formula: 'N₂', percent: 78.1, color: '#3b82f6' },
      { formula: 'O₂', percent: 20.9, color: '#2dd4bf' },
      { formula: 'Ar/CO₂', percent: 1.0, color: '#94a3b8' },
    ],
    layers: [
      { name: { id: 'Kerak & Samudra', en: 'Crust & Oceans' }, radiusFraction: 1.0, color: '#3b82f6', note: { id: '5–70 km lempeng tektonik aktif', en: 'Active tectonic plates' } },
      { name: { id: 'Mantel Silikat', en: 'Silicate Mantle' }, radiusFraction: 0.94, color: '#dc2626', note: { id: 'Magma kental penggerak lempeng', en: 'Drives continental drift' } },
      { name: { id: 'Inti Luar Cair', en: 'Liquid Outer Core' }, radiusFraction: 0.55, color: '#f97316', note: { id: 'Menghasilkan medan magnet Bumi', en: 'Generates magnetic shield' } },
      { name: { id: 'Inti Dalam Padat', en: 'Solid Inner Core' }, radiusFraction: 0.2, color: '#fef08a', note: { id: 'Besi-nikel padat ~5.400 °C', en: 'Solid iron-nickel ~5,400 °C' } },
    ],
    dayLengthLabel: { id: '23 jam 56 menit', en: '23h 56m' },
  },
  mars: {
    tagline: {
      id: 'Gurun oksida besi dengan gunung berapi dan ngarai raksasa',
      en: 'Rust-red desert world of giant volcanoes and ancient riverbeds',
    },
    surfaceNote: {
      id: 'Dulu pernah memiliki danau dan sungai cair. Kini atmosfernya sangat tipis dengan badai debu yang bisa menyelimuti satu planet.',
      en: 'Once carved by flowing rivers and lakes; now holds a tenuous CO₂ atmosphere prone to planet-wide dust storms.',
    },
    missions: ['Curiosity', 'Perseverance', 'Ingenuity', 'MRO', 'InSight'],
    highlightFact: {
      id: 'Olympus Mons di Mars menjulang setinggi ~22 km — hampir 2,5 kali tinggi Gunung Everest!',
      en: 'Olympus Mons towers ~22 km high — nearly 2.5 times the height of Mount Everest!',
    },
    composition: [
      { formula: 'CO₂', percent: 95.3, color: '#ea580c' },
      { formula: 'N₂', percent: 2.6, color: '#60a5fa' },
      { formula: 'Ar', percent: 2.1, color: '#94a3b8' },
    ],
    layers: [
      { name: { id: 'Kerak Oksida Besi', en: 'Iron-Oxide Crust' }, radiusFraction: 1.0, color: '#c96f4b', note: { id: 'Warna merah akibat karat besi', en: 'Rusty basaltic surface' } },
      { name: { id: 'Mantel Silikat', en: 'Silicate Mantle' }, radiusFraction: 0.9, color: '#9a3412', note: { id: 'Dormant volcanic rock', en: 'Cooler dormant mantle' } },
      { name: { id: 'Inti Besi-Sulfur', en: 'Iron-Sulfur Core' }, radiusFraction: 0.54, color: '#f59e0b', note: { id: 'Cair sebagian (temuan InSight)', en: 'Partially liquid (InSight)' } },
    ],
    dayLengthLabel: { id: '24 jam 37 menit', en: '24h 37m' },
  },
  jupiter: {
    tagline: {
      id: 'Raja raksasa gas dengan badai abadi Bintik Merah Raksasa',
      en: 'King of gas giants ruled by fierce zonal jets and mega-storms',
    },
    surfaceNote: {
      id: 'Tidak memiliki permukaan padat; semakin dalam, gas hidrogen berubah menjadi lautan hidrogen metalik cair bertekanan luar biasa.',
      en: 'No solid surface; crushing pressure compresses hydrogen into a vast ocean of liquid metallic hydrogen.',
    },
    missions: ['Voyager 1 & 2', 'Galileo', 'Juno', 'Europa Clipper'],
    highlightFact: {
      id: 'Massa Jupiter lebih besar dari 2,5 kali gabungan semua planet lain di Tata Surya!',
      en: 'Jupiter is more than 2.5 times as massive as all other Solar System planets combined!',
    },
    composition: [
      { formula: 'H₂', percent: 89.8, color: '#d9a774' },
      { formula: 'He', percent: 10.2, color: '#fbbf24' },
    ],
    layers: [
      { name: { id: 'Awan Gas H₂/He', en: 'Gas Clouds' }, radiusFraction: 1.0, color: '#d1a87e', note: { id: 'Sabuk awan & Bintik Merah', en: 'Banded ammonia clouds' } },
      { name: { id: 'Hidrogen Molekuler', en: 'Liquid Hydrogen' }, radiusFraction: 0.86, color: '#b4784a', note: { id: 'Gas berubah jadi cairan', en: 'Compressed molecular layer' } },
      { name: { id: 'Hidrogen Metalik', en: 'Metallic Hydrogen' }, radiusFraction: 0.72, color: '#38bdf8', note: { id: 'Konduktor pembangkit magnet', en: 'Powers vast magnetosphere' } },
      { name: { id: 'Inti Padat Difus', en: 'Fuzzy Core' }, radiusFraction: 0.25, color: '#94a3b8', note: { id: 'Batu & es ~20.000 °C', en: 'Dense rock & ice mixture' } },
    ],
    dayLengthLabel: { id: '9 jam 55 menit', en: '9h 55m' },
  },
  saturn: {
    tagline: {
      id: 'Permata bercincin es yang termegah di Tata Surya',
      en: 'The ringed jewel encircled by gleaming water-ice bands',
    },
    surfaceNote: {
      id: 'Cincinnya membentang selebar 282.000 km namun ketebalannya rata-rata hanya beberapa puluh meter saja.',
      en: 'Its rings span 282,000 km wide yet average only tens of meters thick — razor-thin cosmic ice sheets.',
    },
    missions: ['Pioneer 11', 'Voyager 1 & 2', 'Cassini-Huygens', 'Dragonfly (Titan)'],
    highlightFact: {
      id: 'Di kutub utara Saturnus terdapat pusaran angin raksasa berbentuk segi enam (Heksagon) yang sempurna!',
      en: 'Saturn’s north pole hosts a persistent six-sided hexagonal jet stream wider than two Earths!',
    },
    composition: [
      { formula: 'H₂', percent: 96.3, color: '#dcc69c' },
      { formula: 'He', percent: 3.2, color: '#fbbf24' },
      { formula: 'CH₄/NH₃', percent: 0.5, color: '#94a3b8' },
    ],
    layers: [
      { name: { id: 'Awan Amonia & Gas', en: 'Ammonia Clouds' }, radiusFraction: 1.0, color: '#dcc69c', note: { id: 'Kepadatan lebih rendah dari air', en: 'Lower density than water' } },
      { name: { id: 'Hidrogen Cair', en: 'Liquid Hydrogen' }, radiusFraction: 0.82, color: '#bfa16f', note: { id: 'Berangsur semakin padat', en: 'Gradually denser interior' } },
      { name: { id: 'Hidrogen Metalik', en: 'Metallic Hydrogen' }, radiusFraction: 0.54, color: '#60a5fa', note: { id: 'Lapisan penghasil medan magnet', en: 'Electrical dynamo layer' } },
      { name: { id: 'Inti Batu & Es', en: 'Rock-Ice Core' }, radiusFraction: 0.24, color: '#94a3b8', note: { id: 'Sekitar 9–22× massa Bumi', en: '~9–22 Earth masses' } },
    ],
    dayLengthLabel: { id: '10 jam 39 menit', en: '10h 39m' },
  },
  uranus: {
    tagline: {
      id: 'Raksasa es biru pucat yang menggelinding miring',
      en: 'Pale cyan ice giant rolling sideways along its orbit',
    },
    surfaceNote: {
      id: 'Gas metana menyerap cahaya merah dan memantulkan rona biru kehijauan; bagian dalamnya didominasi es super-ionik panas.',
      en: 'Methane gas absorbs red sunlight leaving a serene cyan glow above a dense mantle of water, ammonia, and methane ices.',
    },
    missions: ['Voyager 2'],
    highlightFact: {
      id: 'Uranus mencatat suhu atmosfer terdingin di Tata Surya hingga −224 °C.',
      en: 'Uranus holds the coldest planetary atmosphere temperature recorded at −224 °C.',
    },
    composition: [
      { formula: 'H₂', percent: 82.5, color: '#67e8f9' },
      { formula: 'He', percent: 15.2, color: '#a5f3fc' },
      { formula: 'CH₄', percent: 2.3, color: '#0284c7' },
    ],
    layers: [
      { name: { id: 'Atmosfer Metana', en: 'Methane Atmosphere' }, radiusFraction: 1.0, color: '#84c9d3', note: { id: 'Penyebab warna biru-sian', en: 'Gives Uranus its cyan hue' } },
      { name: { id: 'Mantel Es Panas', en: 'Ionic Ice Mantle' }, radiusFraction: 0.8, color: '#0891b2', note: { id: 'Air, amonia & metana padat', en: 'Water, ammonia & methane ice' } },
      { name: { id: 'Inti Silikat', en: 'Silicate Core' }, radiusFraction: 0.25, color: '#64748b', note: { id: 'Kecil & padat', en: 'Compact rocky core' } },
    ],
    dayLengthLabel: { id: '17 jam 14 menit (retro)', en: '17h 14m (retrograde)' },
  },
  neptune: {
    tagline: {
      id: 'Raksasa es biru tua dengan angin supersonik terkuat',
      en: 'Deep azure ice giant swept by supersonic winds',
    },
    surfaceNote: {
      id: 'Angin atmosfernya mencapai lebih dari 2.100 km/jam meski menerima cahaya Matahari 900× lebih redup daripada Bumi.',
      en: 'Winds scream past 2,100 km/h despite receiving 900× less sunlight than Earth.',
    },
    missions: ['Voyager 2'],
    highlightFact: {
      id: 'Neptunus adalah planet pertama yang ditemukan lewat perhitungan matematika sebelum terlihat di teleskop!',
      en: 'Neptune was the first planet discovered through mathematical prediction before visual sighting!',
    },
    composition: [
      { formula: 'H₂', percent: 80, color: '#3b82f6' },
      { formula: 'He', percent: 19, color: '#93c5fd' },
      { formula: 'CH₄', percent: 1.0, color: '#1d4ed8' },
    ],
    layers: [
      { name: { id: 'Atmosfer Biru Kobalt', en: 'Cobalt Atmosphere' }, radiusFraction: 1.0, color: '#436fd8', note: { id: 'Awan cirrus metana cepat', en: 'High-speed methane cirrus' } },
      { name: { id: 'Mantel Es Cair', en: 'Fluid Ice Mantle' }, radiusFraction: 0.8, color: '#1e3a8a', note: { id: 'Kemungkinan terjadi hujan berlian', en: 'Extreme pressure diamond rain' } },
      { name: { id: 'Inti Batu & Besi', en: 'Rock-Iron Core' }, radiusFraction: 0.28, color: '#64748b', note: { id: 'Sekitar 1,2× massa Bumi', en: '~1.2 Earth masses' } },
    ],
    dayLengthLabel: { id: '16 jam 6 menit', en: '16h 6m' },
  },
};

export interface SpectralClassInfo {
  code: string;
  color: string;
  tempRange: string;
  lifetime: { id: string; en: string };
  share: string;
  example: string;
  highlighted?: boolean;
}

export const SPECTRAL_CLASSES: SpectralClassInfo[] = [
  { code: 'O', color: '#93c5fd', tempRange: '> 30.000 K', lifetime: { id: 'Beberapa juta thn', en: 'Few million yr' }, share: '0,00003%', example: 'Alnitak' },
  { code: 'B', color: '#bfdbfe', tempRange: '10–30 rb K', lifetime: { id: '10–100 juta thn', en: '10–100M yr' }, share: '0,13%', example: 'Rigel' },
  { code: 'A', color: '#f1f5f9', tempRange: '7,5–10 rb K', lifetime: { id: '0,5–2 miliar thn', en: '0.5–2B yr' }, share: '0,6%', example: 'Sirius' },
  { code: 'F', color: '#fef9c3', tempRange: '6–7,5 rb K', lifetime: { id: '2–5 miliar thn', en: '2–5B yr' }, share: '3%', example: 'Procyon' },
  { code: 'G', color: '#fde047', tempRange: '5,2–6 rb K', lifetime: { id: '~10 miliar thn', en: '~10B yr' }, share: '7,6%', example: 'Matahari, 55 Cancri A', highlighted: true },
  { code: 'K', color: '#fb923c', tempRange: '3,7–5,2 rb K', lifetime: { id: '15–30 miliar thn', en: '15–30B yr' }, share: '12,1%', example: 'Alpha Cen B' },
  { code: 'M', color: '#ef4444', tempRange: '2,4–3,7 rb K', lifetime: { id: '> 100 miliar thn', en: '> 100B yr' }, share: '76,5%', example: 'TRAPPIST-1, Kepler-186', highlighted: true },
];

export interface TimelineItem {
  year: string;
  title: { id: string; en: string };
  detail: { id: string; en: string };
}

export const ASTRONOMY_TIMELINE: TimelineItem[] = [
  {
    year: '1543',
    title: { id: 'Heliosentrisme Copernicus', en: 'Copernican Heliocentrism' },
    detail: {
      id: 'Mengusulkan bahwa Matahari — bukan Bumi — berada di pusat tata planet.',
      en: 'Proposed that the Sun, rather than Earth, sits at the center of our planetary system.',
    },
  },
  {
    year: '1609',
    title: { id: 'Hukum Orbit Kepler', en: "Kepler's Laws of Motion" },
    detail: {
      id: 'Membuktikan orbit planet berbentuk elips dan kecepatannya berubah sesuai jarak ke Matahari.',
      en: 'Proved planetary orbits are ellipses and orbital speed varies with distance from the Sun.',
    },
  },
  {
    year: '1977',
    title: { id: 'Peluncuran Voyager 1 & 2', en: 'Voyager 1 & 2 Launch' },
    detail: {
      id: 'Mengunjungi semua raksasa gas & es luar lalu menembus ruang antarbintang.',
      en: 'Visited all four outer giants before Voyager 1 entered interstellar space.',
    },
  },
  {
    year: '1992',
    title: { id: 'Eksoplanet Pertama Dikonfirmasi', en: 'First Confirmed Exoplanets' },
    detail: {
      id: 'Membuka era baru penemuan lebih dari 5.700 planet di luar Tata Surya hingga kini.',
      en: 'Opened a golden era that has now cataloged over 5,700 planets beyond our Solar System.',
    },
  },
  {
    year: '2014',
    title: { id: 'Penemuan Kepler-186f', en: 'Kepler-186f Discovery' },
    detail: {
      id: 'Eksoplanet seukuran Bumi pertama yang tervalidasi di zona layak huni bintang lain.',
      en: 'First validated Earth-sized planet confirmed within another star’s habitable zone.',
    },
  },
  {
    year: '2017',
    title: { id: 'Tujuh Dunia TRAPPIST-1', en: 'TRAPPIST-1 Seven Worlds' },
    detail: {
      id: 'Mengungkap tujuh planet berbatu dalam resonansi orbit kompak mengelilingi katai merah.',
      en: 'Revealed seven resonant rocky worlds packed tightly around an ultra-cool red dwarf.',
    },
  },
  {
    year: '2022',
    title: { id: 'Era Spektroskopi JWST', en: 'JWST Atmospheric Era' },
    detail: {
      id: 'Teleskop James Webb mulai mengukur suhu dan jejak atmosfer eksoplanet secara langsung.',
      en: 'The James Webb Space Telescope began directly probing exoplanet heat and atmospheres.',
    },
  },
];

export function getDossierFallback(
  bodyId: string,
  classification: string,
  atmosphere: string,
  lang: LearnLang,
): BodyDossier {
  if (BODY_DOSSIERS[bodyId]) return BODY_DOSSIERS[bodyId];
  const isLava = /lava|hot|scorched/i.test(classification);
  const isGas = /gas|jupiter|saturn/i.test(classification);
  const isOcean = /ocean|water|temperate/i.test(classification);
  const isIce = /ice|cryo/i.test(classification);

  return {
    tagline: {
      id: `${classification} di sistem eksoplanet luar Tata Surya`,
      en: `${classification} orbiting a distant exoplanet host star`,
    },
    surfaceNote: {
      id: `Profil atmosfer yang teramati / dimodelkan: ${atmosphere}. Pengamatan spektroskopi lanjutan seperti JWST terus memetakan komposisinya.`,
      en: `Observed / modeled envelope: ${atmosphere}. Ongoing spectroscopy from missions like JWST continues refining its chemistry.`,
    },
    missions: ['Kepler / TESS', 'JWST (target riset)', 'Spitzer'],
    highlightFact: {
      id: isLava
        ? 'Radiasi bintang yang ekstrem mampu menguapkan batuan silikat di sisi siang planet.'
        : isOcean
          ? 'Berpotensi memiliki lautan cair di bawah langit kemerahan bintang induknya.'
          : isIce
            ? 'Suhu sangat rendah membekukan air, nitrogen, dan metana di permukaannya.'
            : 'Sebagian besar eksoplanet di galaksi Bima Sakti berukuran di antara Bumi dan Neptunus.',
      en: isLava
        ? 'Extreme stellar flux can vaporize silicate rock across the permanent dayside.'
        : isOcean
          ? 'Potentially harbors liquid water oceans under the warm glow of its host star.'
          : isIce
            ? 'Frigid equilibrium temperatures lock water and volatiles beneath thick frost crusts.'
            : 'Most known exoplanets in the Milky Way fall in size between Earth and Neptune.',
    },
    composition: isGas
      ? [
          { formula: 'H₂', percent: 88, color: '#d9a774' },
          { formula: 'He', percent: 11, color: '#fbbf24' },
          { formula: 'Lainnya', percent: 1, color: '#94a3b8' },
        ]
      : isOcean
        ? [
            { formula: 'N₂', percent: 70, color: '#3b82f6' },
            { formula: 'CO₂', percent: 22, color: '#f59e0b' },
            { formula: 'H₂O', percent: 8, color: '#2dd4bf' },
          ]
        : [
            { formula: 'CO₂/CO', percent: 65, color: '#ea580c' },
            { formula: 'N₂/SiO', percent: 35, color: '#94a3b8' },
          ],
    layers: isGas
      ? [
          { name: { id: 'Selubung Gas H₂/He', en: 'H₂/He Envelope' }, radiusFraction: 1.0, color: '#cfa97a', note: { id: 'Atmosfer tebal bertekanan', en: 'Deep gaseous envelope' } },
          { name: { id: 'Lapisan Cair Padat', en: 'Dense Fluid Layer' }, radiusFraction: 0.72, color: '#60a5fa', note: { id: 'Fluida superkritis bertekanan tinggi', en: 'Supercritical high-pressure fluid' } },
          { name: { id: 'Inti Berat', en: 'Heavy Core' }, radiusFraction: 0.28, color: '#94a3b8', note: { id: 'Batu & logam padat', en: 'Rock & metallic core' } },
        ]
      : isLava
        ? [
            { name: { id: 'Samudra Magma', en: 'Magma Ocean' }, radiusFraction: 1.0, color: '#ea580c', note: { id: 'Silikat cair menyala di sisi siang', en: 'Glowing molten silicate' } },
            { name: { id: 'Mantel Panas', en: 'Superheated Mantle' }, radiusFraction: 0.88, color: '#b91c1c', note: { id: 'Konveksi panas sangat aktif', en: 'Intense mantle convection' } },
            { name: { id: 'Inti Besi', en: 'Iron Core' }, radiusFraction: 0.52, color: '#f59e0b', note: { id: 'Padat di tekanan ekstrem', en: 'Compressed metallic core' } },
          ]
        : isOcean
          ? [
              { name: { id: 'Samudra & Awan', en: 'Oceans & Clouds' }, radiusFraction: 1.0, color: '#3b82f6', note: { id: 'Kandidat lapisan air global', en: 'Candidate liquid water layer' } },
              { name: { id: 'Mantel Silikat', en: 'Silicate Mantle' }, radiusFraction: 0.86, color: '#b45309', note: { id: 'Mineral berbatu hangat', en: 'Warm rocky interior' } },
              { name: { id: 'Inti Besi', en: 'Iron Core' }, radiusFraction: 0.48, color: '#f59e0b', note: { id: 'Kaya besi & nikel', en: 'Dense iron-nickel core' } },
            ]
          : [
              { name: { id: isIce ? 'Kerak Es & Batu' : 'Kerak Silikat', en: isIce ? 'Ice-Rock Crust' : 'Silicate Crust' }, radiusFraction: 1.0, color: isIce ? '#93c5fd' : '#a88974', note: { id: 'Lapisan permukaan padat', en: 'Solid outer shell' } },
              { name: { id: 'Mantel Padat', en: 'Rocky Mantle' }, radiusFraction: 0.88, color: '#64748b', note: { id: 'Silikat & es terkompresi', en: 'Compressed silicate rock' } },
              { name: { id: 'Inti Logam', en: 'Metallic Core' }, radiusFraction: 0.46, color: '#d97706', note: { id: 'Inti besi padat', en: 'Dense iron core' } },
            ],
    dayLengthLabel: {
      id: lang === 'id' ? 'Terkunci / sinkron' : 'Tidally locked',
      en: 'Tidally locked / resonant',
    },
  };
}
