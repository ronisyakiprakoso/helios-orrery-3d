export type LearnLang = 'id' | 'en';

export interface TourStop {
  bodyId: string | null; // null = overview
  title: { id: string; en: string };
  description: { id: string; en: string };
  funFact: { id: string; en: string };
  enableHabZone?: boolean;
  enableKeplerSweep?: boolean;
  recommendedTimeScale?: number;
}

export interface QuizQuestion {
  id: string;
  systemId: 'solar' | 'trappist1' | 'kepler186' | 'cancri55';
  /** Optional planet/star to fly to when clicking "Lihat Petunjuk" */
  clueBodyId?: string | null;
  clueSweep?: boolean;
  question: { id: string; en: string };
  options: { id: string; en: string }[];
  correctIndex: number;
  explanation: { id: string; en: string };
}

export const SYSTEM_TOURS: Record<'solar' | 'trappist1' | 'kepler186' | 'cancri55', TourStop[]> = {
  solar: [
    {
      bodyId: null,
      title: { id: 'Arsitektur Tata Surya', en: 'Solar System Architecture' },
      description: {
        id: 'Perhatikan sabuk batu di antara Mars dan Jupiter serta zona hijau toska tempat air cair dapat bertahan.',
        en: 'Notice the rocky asteroid belt dividing inner and outer worlds and the teal band where liquid water can exist.',
      },
      funFact: {
        id: 'Matahari menyimpan 99,86% dari seluruh massa Tata Surya.',
        en: 'The Sun contains 99.86% of the entire mass of the Solar System.',
      },
      enableHabZone: true,
      enableKeplerSweep: false,
      recommendedTimeScale: 1,
    },
    {
      bodyId: 'mercury',
      title: { id: 'Kepler & Orbit Lonjong Merkurius', en: "Mercury's Eccentric Orbit" },
      description: {
        id: 'Merkurius punya orbit paling lonjong (e = 0,206). Nyalakan sapuan Kepler untuk melihatnya melaju lebih cepat saat dekat Matahari!',
        en: 'Mercury has the most eccentric orbit (e = 0.206). Watch the Kepler sweep widen and shorten as it speeds up near perihelion!',
      },
      funFact: {
        id: 'Satu tahun di Merkurius hanya berlangsung 88 hari Bumi.',
        en: 'One year on Mercury lasts just 88 Earth days.',
      },
      enableKeplerSweep: true,
      recommendedTimeScale: 0.7,
    },
    {
      bodyId: 'earth',
      title: { id: 'Bumi di Zona Layak Huni', en: 'Earth in the Habitable Zone' },
      description: {
        id: 'Kemiringan sumbu 23,4° inilah yang menciptakan empat musim saat Bumi mengelilingi Matahari bersama Bulan.',
        en: "Earth's 23.4° axial tilt drives our four seasons while the Moon stabilizes its spin.",
      },
      funFact: {
        id: 'Cahaya Matahari butuh sekitar 8 menit 20 detik untuk tiba di Bumi.',
        en: 'Sunlight takes about 8 minutes 20 seconds to reach Earth.',
      },
      enableHabZone: true,
      enableKeplerSweep: false,
      recommendedTimeScale: 1,
    },
    {
      bodyId: 'mars',
      title: { id: 'Mars, Planet Merah Berdebu', en: 'Mars, the Rusty World' },
      description: {
        id: 'Di dekat tepi luar zona layak huni, Mars mengorbit dengan gravitasi hanya 38% Bumi — tempat gunung tertinggi di Tata Surya berada.',
        en: 'Near the outer habitable edge, Mars has just 38% of Earth gravity and hosts the tallest volcano known: Olympus Mons.',
      },
      funFact: {
        id: 'Jika beratmu 60 kg di Bumi, di Mars hanya sekitar 23 kg!',
        en: 'If you weigh 60 kg on Earth, you weigh only about 23 kg on Mars.',
      },
      enableHabZone: true,
      enableKeplerSweep: true,
      recommendedTimeScale: 1.5,
    },
    {
      bodyId: 'saturn',
      title: { id: 'Cincin Es & Celah Cassini Saturnus', en: "Saturn's Icy Ring System" },
      description: {
        id: 'Cincin megah Saturnus tersusun dari miliaran bongkahan es air, terpisah jelas oleh celah gelap bernama Divisi Cassini.',
        en: 'Saturn’s vast rings are made of billions of water-ice particles, carved apart by the dark Cassini Division.',
      },
      funFact: {
        id: 'Massa jenis rata-rata Saturnus lebih ringan dari air!',
        en: 'Saturn’s average density is lower than liquid water.',
      },
      enableKeplerSweep: false,
      recommendedTimeScale: 2.5,
    },
    {
      bodyId: 'uranus',
      title: { id: 'Uranus yang Menggelinding Miring', en: 'Uranus Rolling Sideways' },
      description: {
        id: 'Dengan kemiringan sumbu ekstrem 97,8°, Uranus seperti menggelinding menyamping di sepanjang lintasan orbitnya.',
        en: 'Tilted at an extreme 97.8°, Uranus practically rolls sideways along its orbital path.',
      },
      funFact: {
        id: 'Satu musim di kutub Uranus berlangsung selama 21 tahun Bumi.',
        en: 'Each polar season on Uranus lasts about 21 Earth years.',
      },
      enableKeplerSweep: false,
      recommendedTimeScale: 3,
    },
  ],
  trappist1: [
    {
      bodyId: null,
      title: { id: 'Sistem Mini Seukuran Tata Surya Bulan', en: 'A Compact Resonant Chain' },
      description: {
        id: 'Ketujuh eksoplanet berbatu TRAPPIST-1 semuanya mengorbit lebih dekat daripada Merkurius terhadap Matahari.',
        en: 'All seven rocky TRAPPIST-1 worlds pack closer to their star than Mercury orbits the Sun.',
      },
      funFact: {
        id: 'Dari permukaan satu planet, planet tetangganya bisa tampak sebesar Bulan purnama di langit!',
        en: 'From one planet’s sky, neighboring worlds can look larger than Earth’s full Moon.',
      },
      enableHabZone: true,
      recommendedTimeScale: 0.8,
    },
    {
      bodyId: 't1-b',
      title: { id: 'TRAPPIST-1b: Panas & Terkunci Pasang Surut', en: 'TRAPPIST-1b: Tidally Locked' },
      description: {
        id: 'Menyelesaikan satu tahun hanya dalam 1,5 hari Bumi, satu sisinya selalu siang dan sisi lainnya malam abadi.',
        en: 'Orbiting in just 1.5 Earth days, one hemisphere faces permanent day and the other perpetual night.',
      },
      funFact: {
        id: 'Observatorium JWST menemukan suhu siangnya sekitar 230 °C.',
        en: 'JWST infrared observations measured daytime temperatures near 230 °C.',
      },
      enableKeplerSweep: true,
      recommendedTimeScale: 0.5,
    },
    {
      bodyId: 't1-e',
      title: { id: 'TRAPPIST-1e: Kandidat Terbaik Kehidupan', en: 'TRAPPIST-1e: Prime Ocean Candidate' },
      description: {
        id: 'Berada tepat di tengah zona layak huni dengan ukuran dan kepadatan inti besi yang paling mirip Bumi.',
        en: 'Seated squarely inside the habitable zone with Earth-like density and incoming starlight.',
      },
      funFact: {
        id: 'Setahun di TRAPPIST-1e hanya 6,1 hari Bumi — ulang tahunmu setiap minggu!',
        en: 'One year lasts 6.1 Earth days — you would celebrate a birthday nearly every week!',
      },
      enableHabZone: true,
      enableKeplerSweep: false,
      recommendedTimeScale: 0.8,
    },
  ],
  kepler186: [
    {
      bodyId: null,
      title: { id: 'Celah Besar Menuju Dunia Layak Huni', en: 'The Gap to Kepler-186f' },
      description: {
        id: 'Empat planet dalam mengumpul rapat di dekat bintang katai merah, sementara planet f berada jauh di zona layak huni.',
        en: 'Four warm super-Earths cluster tightly near the red dwarf while world f orbits out in the habitable zone.',
      },
      funFact: {
        id: 'Sistem ini berjarak sekitar 582 tahun cahaya di rasi bintang Cygnus.',
        en: 'This system lies roughly 582 light-years away in Cygnus.',
      },
      enableHabZone: true,
      recommendedTimeScale: 1,
    },
    {
      bodyId: 'k186-f',
      title: { id: 'Kepler-186f: Tonggak Sejarah Astronomi', en: 'Kepler-186f: Historic Milestone' },
      description: {
        id: 'Ditemukan tahun 2014, inilah eksoplanet seukuran Bumi pertama yang tervalidasi berada di zona layak huni bintang lain.',
        en: 'Validated in 2014, this was the first Earth-sized planet confirmed inside another star’s habitable zone.',
      },
      funFact: {
        id: 'Siang hari di sana kira-kira seterang senja sore hari di Bumi.',
        en: 'High noon there looks roughly as bright as late sunset on Earth.',
      },
      enableHabZone: true,
      enableKeplerSweep: true,
      recommendedTimeScale: 1.4,
    },
  ],
  cancri55: [
    {
      bodyId: 'c55-e',
      title: { id: 'Janssen: Dunia Lautan Magma', en: 'Janssen: Molten Magma Super-Earth' },
      description: {
        id: '55 Cancri e mengorbit begitu dekat sehingga satu tahunnya cuma 17,7 jam! Suhu permukaannya cukup untuk melelehkan besi.',
        en: '55 Cancri e completes a year in only 17.7 hours, hot enough to melt iron across its glowing surface.',
      },
      funFact: {
        id: 'Gravitasi permukaannya 2,27× Bumi — tubuh terasa lebih dari dua kali lebih berat.',
        en: 'Surface gravity is 2.27× Earth — you would feel more than twice as heavy.',
      },
      enableKeplerSweep: true,
      recommendedTimeScale: 0.4,
    },
    {
      bodyId: 'c55-f',
      title: { id: 'Harriot & Orbit Sangat Lonjong', en: "Harriot's Eccentric Swing" },
      description: {
        id: 'Dengan eksentrisitas e = 0,305, planet raksasa gas ini adalah contoh dramatis Hukum ke-2 Kepler saat melintasi zona layak huni.',
        en: 'With eccentricity e = 0.305, Harriot dramatically demonstrates Kepler’s 2nd Law across the habitable zone.',
      },
      funFact: {
        id: 'Aktifkan sapuan Kepler untuk melihat selisih kecepatan di periapsis dan apoapsis!',
        en: 'Watch the amber periapsis wedge vs teal apoapsis wedge change shape in real time!',
      },
      enableHabZone: true,
      enableKeplerSweep: true,
      recommendedTimeScale: 1.4,
    },
  ],
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-sol-1',
    systemId: 'solar',
    clueBodyId: 'mercury',
    clueSweep: true,
    question: {
      id: 'Planet mana di Tata Surya yang punya orbit paling lonjong (eksentrisitas tertinggi)?',
      en: 'Which planet in our Solar System has the most elliptical (eccentric) orbit?',
    },
    options: [
      { id: 'Venus', en: 'Venus' },
      { id: 'Merkurius', en: 'Mercury' },
      { id: 'Neptunus', en: 'Neptune' },
      { id: 'Bumi', en: 'Earth' },
    ],
    correctIndex: 1,
    explanation: {
      id: 'Merkurius memiliki eksentrisitas e = 0,2056, membuat jaraknya ke Matahari berubah drastis antara perihelion dan aphelion.',
      en: 'Mercury has an eccentricity of 0.2056, causing dramatic speed and distance shifts between perihelion and aphelion.',
    },
  },
  {
    id: 'q-sol-2',
    systemId: 'solar',
    clueBodyId: 'mercury',
    clueSweep: true,
    question: {
      id: 'Menurut Hukum ke-2 Kepler, kapan sebuah planet bergerak paling cepat di orbitnya?',
      en: 'According to Kepler’s 2nd Law, when does a planet move fastest?',
    },
    options: [
      { id: 'Saat paling jauh dari bintang (apoapsis)', en: 'Farthest from the star (apoapsis)' },
      { id: 'Saat paling dekat dengan bintang (periapsis)', en: 'Closest to the star (periapsis)' },
      { id: 'Kecepatannya selalu konstan', en: 'Its speed is always constant' },
      { id: 'Hanya saat berotasi cepat', en: 'Only when spinning rapidly' },
    ],
    correctIndex: 1,
    explanation: {
      id: 'Agar luas juring yang disapu dalam waktu sama tetap konstan, planet harus melaju lebih cepat ketika dekat bintang.',
      en: 'To sweep equal orbital areas in equal times, a planet must travel faster when closer to its star.',
    },
  },
  {
    id: 'q-sol-3',
    systemId: 'solar',
    clueBodyId: 'uranus',
    question: {
      id: 'Planet raksasa manakah yang sumbu rotasinya paling miring (97,8°, hampir rebah)?',
      en: 'Which giant planet rotates on its side with an extreme 97.8° axial tilt?',
    },
    options: [
      { id: 'Jupiter', en: 'Jupiter' },
      { id: 'Saturnus', en: 'Saturn' },
      { id: 'Uranus', en: 'Uranus' },
      { id: 'Mars', en: 'Mars' },
    ],
    correctIndex: 2,
    explanation: {
      id: 'Kemiringan Uranus mencapai 97,8°, diduga akibat tabrakan besar di masa awal pembentukan Tata Surya.',
      en: 'Uranus tilts 97.8°, likely caused by a massive proto-planetary collision early in its history.',
    },
  },
  {
    id: 'q-sol-4',
    systemId: 'solar',
    clueBodyId: 'jupiter',
    question: {
      id: 'Mengapa berat badanmu di Jupiter jauh lebih besar dibanding di Bumi?',
      en: 'Why would you weigh much more on Jupiter than on Earth?',
    },
    options: [
      { id: 'Karena Jupiter lebih dekat ke Matahari', en: 'Because Jupiter is closer to the Sun' },
      { id: 'Karena gravitasi permukaannya sekitar 2,53× Bumi', en: 'Because its gravity is about 2.53× Earth' },
      { id: 'Karena Jupiter tidak berotasi', en: 'Because Jupiter does not rotate' },
      { id: 'Karena orbitnya lebih cepat', en: 'Because its orbit is faster' },
    ],
    correctIndex: 1,
    explanation: {
      id: 'Dengan massa 318× Bumi, tarikan gravitasi Jupiter mencapai ~2,53 g (berat 60 kg terasa seperti 152 kg).',
      en: 'With 318 Earth masses, Jupiter’s gravity is roughly 2.53 g — 60 kg feels like 152 kg.',
    },
  },
  {
    id: 'q-t1-1',
    systemId: 'trappist1',
    clueBodyId: 't1-e',
    question: {
      id: 'Planet TRAPPIST-1 manakah yang berada di tengah zona layak huni dengan kepadatan paling mirip Bumi?',
      en: 'Which TRAPPIST-1 world sits squarely in the habitable zone with the most Earth-like density?',
    },
    options: [
      { id: 'TRAPPIST-1b', en: 'TRAPPIST-1b' },
      { id: 'TRAPPIST-1e', en: 'TRAPPIST-1e' },
      { id: 'TRAPPIST-1h', en: 'TRAPPIST-1h' },
      { id: 'TRAPPIST-1c', en: 'TRAPPIST-1c' },
    ],
    correctIndex: 1,
    explanation: {
      id: 'TRAPPIST-1e berada ideal di zona layak huni dengan ukuran 0,92 R⊕ dan komposisi berbatu kaya besi.',
      en: 'TRAPPIST-1e lies cleanly in the habitable zone at 0.92 Earth radii with a dense iron-rich core.',
    },
  },
  {
    id: 'q-k186-1',
    systemId: 'kepler186',
    clueBodyId: 'k186-f',
    question: {
      id: 'Apa keistimewaan sejarah dari eksoplanet Kepler-186f?',
      en: 'What makes exoplanet Kepler-186f historically special?',
    },
    options: [
      { id: 'Planet terbesar yang pernah ditemukan', en: 'Largest planet ever discovered' },
      { id: 'Planet pertama dengan cincin biru', en: 'First planet with blue rings' },
      { id: 'Eksoplanet seukuran Bumi pertama yang tervalidasi di zona layak huni', en: 'First validated Earth-sized planet in another star’s habitable zone' },
      { id: 'Mengorbit dua bintang sekaligus', en: 'Orbits two stars at once' },
    ],
    correctIndex: 2,
    explanation: {
      id: 'Ditemukan tahun 2014, Kepler-186f membuktikan bahwa dunia seukuran Bumi benar-benar eksis di zona layak huni bintang lain.',
      en: 'Validated in 2014, Kepler-186f proved Earth-sized worlds exist inside other stars’ habitable zones.',
    },
  },
  {
    id: 'q-c55-1',
    systemId: 'cancri55',
    clueBodyId: 'c55-f',
    clueSweep: true,
    question: {
      id: 'Planet manakah di sistem 55 Cancri yang terkenal sebagai dunia lautan magma dengan orbit 17,7 jam?',
      en: 'Which 55 Cancri planet is famous as a molten magma world with a 17.7-hour orbit?',
    },
    options: [
      { id: '55 Cancri d (Lipperhey)', en: '55 Cancri d (Lipperhey)' },
      { id: '55 Cancri e (Janssen)', en: '55 Cancri e (Janssen)' },
      { id: '55 Cancri f (Harriot)', en: '55 Cancri f (Harriot)' },
      { id: '55 Cancri c (Brahe)', en: '55 Cancri c (Brahe)' },
    ],
    correctIndex: 1,
    explanation: {
      id: '55 Cancri e (Janssen) melesat sangat dekat dengan bintangnya sehingga suhu permukaannya mencapai ~2.573 K.',
      en: '55 Cancri e (Janssen) skims so close to its star that temperatures reach ~2,573 K.',
    },
  },
];
