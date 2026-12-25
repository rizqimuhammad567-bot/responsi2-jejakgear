/**
 * Katalog Alat Camping & Paket Siap Naik - JejakGear
 * Seluruh harga dalam Rupiah per 24 jam (1 hari sewa), berat dalam kilogram.
 */
window.JEJAKGEAR_DATA = {
  categories: [
    { id: "semua", label: "Semua Alat" },
    { id: "shelter", label: "Tenda & Shelter" },
    { id: "carrier", label: "Tas & Carrier" },
    { id: "tidur", label: "Perlengkapan Tidur" },
    { id: "masak", label: "Alat Masak" },
    { id: "trekking", label: "Penerangan & Trekking" }
  ],

  items: [
    {
      id: "tenda-dome",
      code: "01",
      name: "Tenda Dome 4P",
      shortName: "Tenda 4P",
      displayWord: "TENDA",
      category: "shelter",
      categoryLabel: "Tenda & Shelter",
      pillar: "shelter",
      pricePerDay: 35000,
      weightKg: 3.2,
      stock: 8,
      specLine: "Kapasitas 4 orang, double layer PU 3000mm, frame alloy",
      description:
        "Tenda dome kapasitas empat orang dengan pelindung hujan lapis ganda dan ventilasi silang. Sudah termasuk pasak alloy, tali pengencang, dan tas jinjing.",
      image: "assets/img/tenda-dome.png",
      heroBg: "#173328",
      heroAccent: "#E28B5B",
      heroNote: "Cocok untuk pendakian Merbabu, Prau, dan camp ceria grup."
    },
    {
      id: "carrier-60l",
      code: "02",
      name: "Carrier 60L Torso",
      shortName: "Carrier 60L",
      displayWord: "CARRIER",
      category: "carrier",
      categoryLabel: "Tas & Carrier",
      pillar: "carry",
      pricePerDay: 25000,
      weightKg: 1.8,
      stock: 10,
      specLine: "Volume 60 liter, backsystem rangka aluminium, include rain cover",
      description:
        "Ransel pendakian 60 liter dengan penyangga punggung berventilasi dan sabuk pinggang empuk. Cukup menampung logistik untuk perjalanan 2 hingga 3 hari.",
      image: "assets/img/carrier-60l.png",
      heroBg: "#7C2D12",
      heroAccent: "#F6D5B0",
      heroNote: "Distribusi beban stabil dengan rain cover kedap air."
    },
    {
      id: "sleeping-bag",
      code: "03",
      name: "Sleeping Bag Polar",
      shortName: "Sleeping Bag",
      displayWord: "SLEEPING",
      category: "tidur",
      categoryLabel: "Perlengkapan Tidur",
      pillar: "sleep",
      pricePerDay: 12000,
      weightKg: 0.9,
      stock: 16,
      specLine: "Model mummy lapis polar, nyaman hingga 5 derajat Celsius",
      description:
        "Kantung tidur berbahan dakron dan lapisan polar halus untuk menjaga hangat tubuh saat bermalam di ketinggian. Dicuci dan dijemur setelah setiap pemakaian.",
      image: "assets/img/sleeping-bag.png",
      heroBg: "#1C2A3A",
      heroAccent: "#F09B6B",
      heroNote: "Selalu melalui pencucian higienis setelah kembali dari pendaki."
    },
    {
      id: "kompor-nesting",
      code: "04",
      name: "Kompor & Nesting Set",
      shortName: "Kompor Set",
      displayWord: "KOMPOR",
      category: "masak",
      categoryLabel: "Alat Masak",
      pillar: "cook",
      pricePerDay: 18000,
      weightKg: 0.75,
      stock: 12,
      specLine: "Kompor lipat anti-angin + panci nesting 2 susun (tanpa gas)",
      description:
        "Satu paket praktis berisi kompor gas lipat dengan pemantik otomatis dan set panci aluminium anodisasi yang ringan serta mudah dibersihkan.",
      image: "assets/img/kompor-nesting.png",
      heroBg: "#6B3E12",
      heroAccent: "#F5DEB3",
      heroNote: "Ringkas masuk ke dalam saku atas carrier 60L."
    },
    {
      id: "headlamp",
      code: "05",
      name: "Headlamp LED 400 lm",
      shortName: "Headlamp",
      displayWord: "HEADLAMP",
      category: "trekking",
      categoryLabel: "Penerangan & Trekking",
      pillar: "light",
      pricePerDay: 10000,
      weightKg: 0.12,
      stock: 14,
      specLine: "3 mode sorot + mode merah, baterai isi ulang USB-C",
      description:
        "Senter kepala ringan dengan jarak sorot jauh untuk summit attack dini hari. Diserahkan dalam kondisi baterai terisi penuh beserta kabel pengisi daya.",
      image: "assets/img/headlamp.png",
      heroBg: "#1E2120",
      heroAccent: "#F07A48",
      heroNote: "Baterai terisi penuh sebelum serah terima di basecamp."
    },
    {
      id: "matras-alu",
      code: "06",
      name: "Matras Aluminium Foil",
      shortName: "Matras Foil",
      displayWord: "MATRAS",
      category: "tidur",
      categoryLabel: "Perlengkapan Tidur",
      pillar: "sleep",
      pricePerDay: 6000,
      weightKg: 0.35,
      stock: 20,
      specLine: "Ukuran 180 x 60 cm, lapisan foil insulasi hawa dingin tanah",
      description:
        "Alas tidur gulung berlapis spons padat dan aluminium foil untuk menahan lembap serta dingin dari permukaan tanah di dalam tenda.",
      image: "assets/img/matras-alu.png",
      heroBg: "#26332D",
      heroAccent: "#F09B6B",
      heroNote: "Wajib dipasangkan dengan sleeping bag agar tidur tetap hangat."
    },
    {
      id: "flysheet-tarp",
      code: "07",
      name: "Flysheet Tarp 3x4m",
      shortName: "Flysheet 3x4",
      displayWord: "FLYSHEET",
      category: "shelter",
      categoryLabel: "Tenda & Shelter",
      pillar: "shelter",
      pricePerDay: 15000,
      weightKg: 0.85,
      stock: 9,
      specLine: "Ripstop waterproof PU 2000mm, 19 loop jahitan, tali + 6 pasak",
      description:
        "Pelindung tambahan untuk area masak, teras depan tenda, atau shelter darurat saat hujan deras di jalur pendakian.",
      image: "assets/img/flysheet-tarp.png",
      heroBg: "#233B2E",
      heroAccent: "#F6D5B0",
      heroNote: "Tambahan perlindungan hujan untuk area masak kelompok."
    },
    {
      id: "trekking-pole",
      code: "08",
      name: "Trekking Pole Sepasang",
      shortName: "Trekking Pole",
      displayWord: "TREKKING",
      category: "trekking",
      categoryLabel: "Penerangan & Trekking",
      pillar: "light",
      pricePerDay: 14000,
      weightKg: 0.52,
      stock: 11,
      specLine: "2 batang lipat 3 ruas, pegangan gabus, ujung tungsten",
      description:
        "Tongkat bantu pendakian untuk menjaga keseimbangan dan mengurangi beban lutut di tanjakan curam maupun jalur turun yang licin.",
      image: "assets/img/trekking-pole.png",
      heroBg: "#2E2A25",
      heroAccent: "#F09B6B",
      heroNote: "Panjang dapat disesuaikan antara 65 cm hingga 135 cm."
    }
  ],

  presets: [
    {
      id: "solo",
      name: "Paket Solo 1 Orang",
      subtitle: "Cocok jika sudah bergabung di tenda rekan pendakian",
      days: 2,
      items: {
        "carrier-60l": 1,
        "sleeping-bag": 1,
        "matras-alu": 1,
        "headlamp": 1,
        "trekking-pole": 1
      }
    },
    {
      id: "couple",
      name: "Paket Couple 2 Orang",
      subtitle: "Perlengkapan lengkap untuk perjalanan dua orang selama akhir pekan",
      days: 2,
      items: {
        "tenda-dome": 1,
        "carrier-60l": 1,
        "sleeping-bag": 2,
        "matras-alu": 2,
        "kompor-nesting": 1,
        "headlamp": 2
      }
    },
    {
      id: "grup",
      name: "Paket Grup 4 Orang",
      subtitle: "Set lengkap satu tenda besar beserta flysheet dan dapur lapangan",
      days: 2,
      items: {
        "tenda-dome": 1,
        "flysheet-tarp": 1,
        "carrier-60l": 2,
        "sleeping-bag": 4,
        "matras-alu": 4,
        "kompor-nesting": 1,
        "headlamp": 2
      }
    }
  ]
};
