import {
  AdPlacement,
  Article,
  ArticleCategory,
  Brand,
  CarManufacturer,
  FAQ,
  Product,
  ProductCategory,
  RealCar,
  SiteSettings,
} from '../models/index.js';
import { sanitizeRichHtml } from '../utils/htmlSanitizer.js';

const ACCESSED_DATE = '2026-12-07';

/**
 * Idempotently seeds categories, brands, manufacturers, demo die-cast products,
 * source-verified RealCar specs, original articles, FAQs, ad placements, and site settings.
 */
export async function seedDatabase(): Promise<void> {
  // 1. Product Categories (Section 5)
  const categoryDefs = [
    {
      name: 'Sports Cars',
      slug: 'sports-cars',
      sortOrder: 1,
      description: 'Coupes, roadsters, and driver-focused sports models.',
    },
    {
      name: 'Supercars',
      slug: 'supercars',
      sortOrder: 2,
      description: 'Exotic mid-engine hypercars and flagship supercars.',
    },
    {
      name: 'Classic Cars',
      slug: 'classic-cars',
      sortOrder: 3,
      description: 'Iconic 20th-century collector classics.',
    },
    {
      name: 'Racing Cars',
      slug: 'racing-cars',
      sortOrder: 4,
      description: 'GT3, endurance, and touring motorsport liveries.',
    },
    {
      name: 'Formula 1 Cars',
      slug: 'formula-1-cars',
      sortOrder: 5,
      description: 'Grand Prix open-wheel precision scale replicas.',
    },
    {
      name: 'Luxury Cars',
      slug: 'luxury-cars',
      sortOrder: 6,
      description: 'Grand tourers and flagship executive saloons.',
    },
    {
      name: 'SUVs',
      slug: 'suvs',
      sortOrder: 7,
      description: 'Performance and off-road utility icons.',
    },
    {
      name: 'JDM Cars',
      slug: 'jdm-cars',
      sortOrder: 8,
      description: 'Japanese Domestic Market legends.',
    },
    {
      name: 'Vintage Cars',
      slug: 'vintage-cars',
      sortOrder: 9,
      description: 'Pre-1970 heritage coachbuilt automobiles.',
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoryDefs) {
    const doc = await ProductCategory.findOneAndUpdate(
      { slug: cat.slug },
      { ...cat, isActive: true },
      { upsert: true, new: true },
    );
    categoryMap.set(cat.slug, doc._id.toString());
  }

  // 2. Die-cast Brands
  const brandDefs = [
    {
      name: 'AUTOart',
      slug: 'autoart',
      country: 'Hong Kong',
      description: 'Precision composite and die-cast 1:18 collector models.',
    },
    {
      name: 'Minichamps',
      slug: 'minichamps',
      country: 'Germany',
      description: 'Detailed European road, GT, and Formula 1 scale replicas.',
    },
    {
      name: 'Kyosho',
      slug: 'kyosho',
      country: 'Japan',
      description: 'Fine Japanese and European die-cast miniatures.',
    },
    {
      name: 'Hot Wheels',
      slug: 'hot-wheels',
      country: 'USA',
      description: 'Premium 1:64 Car Culture and RLC editions.',
    },
    {
      name: 'Bburago',
      slug: 'bburago',
      country: 'Italy',
      description: 'Official Ferrari and European scale model manufacturer.',
    },
    {
      name: 'Tomica',
      slug: 'tomica',
      country: 'Japan',
      description: 'Tomica Limited Vintage and JDM pocket die-cast replicas.',
    },
  ];

  const brandMap = new Map<string, string>();
  for (const b of brandDefs) {
    const doc = await Brand.findOneAndUpdate(
      { slug: b.slug },
      { ...b, isActive: true },
      { upsert: true, new: true },
    );
    brandMap.set(b.slug, doc._id.toString());
  }

  // 3. Real Car Manufacturers (Section 6)
  const manufacturerDefs = [
    {
      name: 'BMW',
      slug: 'bmw',
      country: 'Germany',
      foundedYear: 1916,
      description: 'Bavarian performance saloons, coupes, and M division icons.',
    },
    {
      name: 'Mercedes-Benz',
      slug: 'mercedes-benz',
      country: 'Germany',
      foundedYear: 1926,
      description: 'Luxury engineering and Mercedes-AMG motorsport machines.',
    },
    {
      name: 'Toyota',
      slug: 'toyota',
      country: 'Japan',
      foundedYear: 1937,
      description: 'From everyday reliability to TOYOTA GAZOO Racing sports cars.',
    },
    {
      name: 'Honda',
      slug: 'honda',
      country: 'Japan',
      foundedYear: 1948,
      description: 'High-revving VTEC engineering and Type R track icons.',
    },
    {
      name: 'Nissan',
      slug: 'nissan',
      country: 'Japan',
      foundedYear: 1933,
      description: 'Home of the Skyline, Z, Silvia, and GT-R performance lineage.',
    },
    {
      name: 'Porsche',
      slug: 'porsche',
      country: 'Germany',
      foundedYear: 1931,
      description: 'Stuttgart sports cars defined by the flat-six 911 heritage.',
    },
    {
      name: 'Ferrari',
      slug: 'ferrari',
      country: 'Italy',
      foundedYear: 1947,
      description: 'Maranello grand tourers, V12 flagships, and hybrid supercars.',
    },
    {
      name: 'Lamborghini',
      slug: 'lamborghini',
      country: 'Italy',
      foundedYear: 1963,
      description: 'Sant’Agata Bolognese mid-engine V10 and V12 supercars.',
    },
  ];

  const mfgMap = new Map<string, string>();
  for (const m of manufacturerDefs) {
    const doc = await CarManufacturer.findOneAndUpdate(
      { slug: m.slug },
      { ...m, isFeatured: true },
      { upsert: true, new: true },
    );
    mfgMap.set(m.slug, doc._id.toString());
  }

  // 4. Collectible Miniature Products (demo catalog in LKR)
  const productDefs = [
    {
      name: 'Porsche 911 GT3 RS (MCW Edition) 1:18',
      slug: 'porsche-911-gt3-rs-mcw-118',
      description:
        'Showroom pastel lavender collector edition with detailed rear swan-neck wing, ventilated fenders, and MCW collector plate.',
      brandSlug: 'autoart',
      categorySlug: 'supercars',
      mfgSlug: 'porsche',
      modelRepresented: 'Porsche 911 GT3 RS (992)',
      scale: '1:18',
      price: 54500,
      discountPercent: 10,
      stock: 8,
      condition: 'Limited Edition',
      material: 'Composite & Die-cast Metal',
      colour: 'Pastel Lavender',
      dimensions: '25.5 × 11.2 × 7.3 cm',
      images: [
        {
          url: '/images/showcase/porsche-gt3rs-mcw.jpg',
          alt: 'Porsche 911 GT3 RS MCW Edition rear profile',
        },
        {
          url: '/images/showcase/porsche-gt3rs-badge.jpg',
          alt: 'Porsche GT3 RS rear badge detail',
        },
      ],
      specifications: {
        'Opening Parts': 'Doors, Front Bonnet',
        Steering: 'Poseable Front Wheels',
        Packaging: 'Collector Window Box',
      },
      featured: true,
      soldCount: 34,
    },
    {
      name: 'Bugatti Bolide Track Hypercar 1:18',
      slug: 'bugatti-bolide-track-118',
      description:
        'Aerodynamic X-tail track-focused miniature hypercar finished in French Racing Blue & Carbon.',
      brandSlug: 'autoart',
      categorySlug: 'racing-cars',
      mfgSlug: null,
      modelRepresented: 'Bugatti Bolide',
      scale: '1:18',
      price: 68500,
      discountPercent: 0,
      stock: 5,
      condition: 'Mint Boxed',
      material: 'Composite & Die-cast Metal',
      colour: 'French Racing Blue',
      dimensions: '26.2 × 11.4 × 6.1 cm',
      images: [
        {
          url: '/images/showcase/bugatti-bolide.jpg',
          alt: 'Bugatti Bolide miniature hypercar rear three-quarter view',
        },
      ],
      specifications: {
        'Rear Diffuser': 'Molded Carbon Texture',
        Tires: 'Slick Track Rubber',
        Base: 'Display Plinth Included',
      },
      featured: true,
      soldCount: 27,
    },
    {
      name: 'McLaren 750S Pearl Pastel Edition 1:18',
      slug: 'mclaren-750s-pearl-pastel-118',
      description:
        'Ultra-clean pearl pink showroom finish featuring sculpted dihedral doors and detailed aerodynamic intakes.',
      brandSlug: 'kyosho',
      categorySlug: 'supercars',
      mfgSlug: null,
      modelRepresented: 'McLaren 750S',
      scale: '1:18',
      price: 49800,
      discountPercent: 5,
      stock: 6,
      condition: 'New',
      material: 'Die-cast Metal & ABS',
      colour: 'Pearl Pastel Rose',
      dimensions: '25.1 × 10.9 × 6.7 cm',
      images: [
        {
          url: '/images/showcase/mclaren-pastel-front.jpg',
          alt: 'McLaren Pearl Pastel supercar front fender close-up',
        },
      ],
      specifications: {
        Doors: 'Opening Dihedral',
        Interior: 'Alcantara-Textured Cabin',
        Base: 'Showroom Box',
      },
      featured: true,
      soldCount: 19,
    },
    {
      name: 'BMW M3 E30 Sport Evolution 1:18',
      slug: 'bmw-m3-e30-118',
      description:
        'Iconic boxy-arch homologation classic finished in brilliant red with cross-spoke alloy wheels.',
      brandSlug: 'minichamps',
      categorySlug: 'classic-cars',
      mfgSlug: 'bmw',
      modelRepresented: 'BMW M3 (E30)',
      scale: '1:18',
      price: 42000,
      discountPercent: 0,
      stock: 11,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Brilliant Red',
      dimensions: '24.1 × 9.4 × 7.6 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'BMW M3 E30 1:18 miniature placeholder',
        },
      ],
      specifications: { Era: '1989–1991 Classic', Wheels: 'BBS Cross-Spoke Style', Scale: '1:18' },
      featured: true,
      soldCount: 42,
    },
    {
      name: 'BMW M5 F90 Competition 1:43',
      slug: 'bmw-m5-f90-competition-143',
      description:
        'Precision 1:43 collector saloon showcasing M Competition trim, quad exhausts, and carbon roof detail.',
      brandSlug: 'minichamps',
      categorySlug: 'luxury-cars',
      mfgSlug: 'bmw',
      modelRepresented: 'BMW M5 (F90)',
      scale: '1:43',
      price: 16500,
      discountPercent: 0,
      stock: 14,
      condition: 'New',
      material: 'Die-cast Metal & Acrylic Case',
      colour: 'Frozen Marina Bay Blue',
      dimensions: '11.5 × 4.6 × 3.4 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'BMW M5 F90 1:43 miniature placeholder',
        },
      ],
      specifications: { Display: 'Acrylic Showcase Cover', Scale: '1:43' },
      featured: false,
      soldCount: 16,
    },
    {
      name: 'Nissan GT-R R35 NISMO 1:24',
      slug: 'nissan-gtr-r35-nismo-124',
      description:
        'Widebody aerodynamic NISMO edition with red pinstripes, carbon rear wing, and opening doors.',
      brandSlug: 'kyosho',
      categorySlug: 'jdm-cars',
      mfgSlug: 'nissan',
      modelRepresented: 'Nissan GT-R (R35)',
      scale: '1:24',
      price: 18900,
      discountPercent: 12,
      stock: 3,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Stealth Grey',
      dimensions: '19.5 × 7.9 × 5.7 cm',
      images: [
        {
          url: '/images/placeholders/jdm-studio.svg',
          alt: 'Nissan GT-R R35 NISMO 1:24 placeholder',
        },
      ],
      specifications: { Series: 'JDM Legends', 'Opening Parts': 'Doors & Bonnet' },
      featured: true,
      soldCount: 38,
    },
    {
      name: 'Honda Civic Type R FL5 1:64',
      slug: 'honda-civic-type-r-fl5-164',
      description:
        'Championship White 1:64 pocket collectible with rubber Real Riders tires and detailed Type R wing.',
      brandSlug: 'tomica',
      categorySlug: 'jdm-cars',
      mfgSlug: 'honda',
      modelRepresented: 'Honda Civic Type R (FL5)',
      scale: '1:64',
      price: 3450,
      discountPercent: 0,
      stock: 25,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Championship White',
      dimensions: '7.2 × 3.0 × 2.3 cm',
      images: [
        {
          url: '/images/placeholders/jdm-studio.svg',
          alt: 'Honda Civic Type R FL5 1:64 placeholder',
        },
      ],
      specifications: { Scale: '1:64', Suspension: 'Working Spring Suspension' },
      featured: false,
      soldCount: 51,
    },
    {
      name: 'Toyota GR86 ZN8 Cup Edition 1:64',
      slug: 'toyota-gr86-zn8-164',
      description:
        'Lightweight rear-wheel-drive coupe replica in Spark Red with black multi-spoke wheels.',
      brandSlug: 'hot-wheels',
      categorySlug: 'sports-cars',
      mfgSlug: 'toyota',
      modelRepresented: 'Toyota GR86 (ZN8)',
      scale: '1:64',
      price: 2950,
      discountPercent: 0,
      stock: 2,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Spark Red',
      dimensions: '6.9 × 2.9 × 2.1 cm',
      images: [
        { url: '/images/placeholders/jdm-studio.svg', alt: 'Toyota GR86 ZN8 1:64 placeholder' },
      ],
      specifications: { Tires: 'Rubber Tread', Chassis: 'Metal Base' },
      featured: false,
      soldCount: 29,
    },
    {
      name: 'Ferrari SF90 Stradale Fiorano 1:18',
      slug: 'ferrari-sf90-stradale-118',
      description:
        'Assetto Fiorano inspired livery with detailed mid-engine V8 bay and carbon-style splitters.',
      brandSlug: 'bburago',
      categorySlug: 'supercars',
      mfgSlug: 'ferrari',
      modelRepresented: 'Ferrari SF90 Stradale',
      scale: '1:18',
      price: 31500,
      discountPercent: 8,
      stock: 9,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Rosso Corsa / Argento',
      dimensions: '26.1 × 10.9 × 6.6 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'Ferrari SF90 Stradale 1:18 placeholder',
        },
      ],
      specifications: {
        'Opening Parts': 'Doors, Engine Cover, Front Trunk',
        License: 'Official Ferrari Licensed',
      },
      featured: true,
      soldCount: 31,
    },
    {
      name: 'Scuderia F1-75 Grand Prix Racer 1:43',
      slug: 'scuderia-f1-75-143',
      description:
        'Ground-effect Formula 1 miniature featuring halo cockpit detail and Pirelli soft-compound tires.',
      brandSlug: 'bburago',
      categorySlug: 'formula-1-cars',
      mfgSlug: 'ferrari',
      modelRepresented: 'Ferrari F1-75',
      scale: '1:43',
      price: 7800,
      discountPercent: 0,
      stock: 17,
      condition: 'New',
      material: 'Die-cast Metal & ABS',
      colour: 'Matte Rosso',
      dimensions: '13.0 × 4.6 × 2.7 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'Formula 1 1:43 miniature placeholder',
        },
      ],
      specifications: { Series: 'Formula 1', Case: 'Acrylic Display Box' },
      featured: false,
      soldCount: 44,
    },
    {
      name: 'Mercedes-AMG G 63 Heritage SUV 1:24',
      slug: 'mercedes-amg-g63-124',
      description:
        'Boxy luxury performance SUV replica with side-exit exhaust detailing and spare wheel carrier.',
      brandSlug: 'bburago',
      categorySlug: 'suvs',
      mfgSlug: 'mercedes-benz',
      modelRepresented: 'Mercedes-AMG G 63',
      scale: '1:24',
      price: 14500,
      discountPercent: 0,
      stock: 7,
      condition: 'New',
      material: 'Die-cast Metal',
      colour: 'Obsidian Black',
      dimensions: '20.2 × 8.5 × 8.1 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'Mercedes-AMG G 63 1:24 placeholder',
        },
      ],
      specifications: { Scale: '1:24', Doors: 'Opening Front Doors' },
      featured: false,
      soldCount: 15,
    },
    {
      name: 'Porsche 356A Speedster 1957 1:18',
      slug: 'porsche-356a-speedster-1957-118',
      description:
        'Pre-1960 open-top vintage roadster finished in silver metallic with tan leatherette interior.',
      brandSlug: 'kyosho',
      categorySlug: 'vintage-cars',
      mfgSlug: 'porsche',
      modelRepresented: 'Porsche 356A Speedster',
      scale: '1:18',
      price: 38900,
      discountPercent: 0,
      stock: 0,
      condition: 'Pre-Owned',
      material: 'Die-cast Metal',
      colour: 'Silver Metallic',
      dimensions: '22.0 × 9.2 × 6.8 cm',
      images: [
        {
          url: '/images/placeholders/diecast-studio.svg',
          alt: 'Porsche 356A Speedster 1:18 placeholder',
        },
      ],
      specifications: { Vintage: '1957 Model', Condition: 'Collector Display Mint' },
      featured: false,
      soldCount: 12,
    },
  ];

  const productMap = new Map<string, string>();
  for (const p of productDefs) {
    const doc = await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        name: p.name,
        slug: p.slug,
        description: p.description,
        brand: brandMap.get(p.brandSlug),
        category: categoryMap.get(p.categorySlug),
        vehicleManufacturer: p.mfgSlug ? mfgMap.get(p.mfgSlug) : null,
        modelRepresented: p.modelRepresented,
        scale: p.scale,
        price: p.price,
        discountPercent: p.discountPercent,
        stock: p.stock,
        condition: p.condition,
        material: p.material,
        colour: p.colour,
        dimensions: p.dimensions,
        images: p.images,
        specifications: p.specifications,
        featured: p.featured,
        soldCount: p.soldCount,
        isActive: true,
      },
      { upsert: true, new: true },
    );
    productMap.set(p.slug, doc._id.toString());
  }

  // 5. Verified Generation-Specific Real Cars (Section 6 & Section 7)
  // Missing/unverified fields are strictly stored as null and displayed as "Not available".
  const realCarDefs = [
    {
      mfgSlug: 'bmw',
      model: 'M5',
      generation: 'F90 Competition',
      slug: 'm5-f90',
      productionYears: { start: 2018, end: 2023 },
      vehicleCategory: 'Luxury Performance Saloon',
      overview:
        'The F90 BMW M5 Competition pairs a twin-turbocharged 4.4-litre V8 with M xDrive all-wheel drive (including a selectable 2WD mode) and an 8-speed M Steptronic transmission.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'BMW M5 F90 Competition reference' },
      ],
      keyFeatures: [
        'M xDrive AWD with 2WD mode',
        '8-speed M Steptronic with Drivelogic',
        'Carbon-fibre reinforced plastic (CFRP) roof',
      ],
      engine: {
        type: '4.4-litre Twin-Turbocharged V8 (S63)',
        capacityCc: 4395,
        cylinders: 8,
        maxPowerHp: 625,
        maxTorqueNm: 750,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'BMW Group PressClub — BMW M5 Competition Technical Data',
            url: 'https://www.press.bmwgroup.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 3.3,
        topSpeedKmh: 250,
        transmission: '8-speed M Steptronic automatic',
        drivetrain: 'AWD (M xDrive)',
        sources: [
          {
            title: 'BMW Group PressClub — BMW M5 Competition',
            url: 'https://www.press.bmwgroup.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4983,
        widthMm: 1903,
        heightMm: 1473,
        wheelbaseMm: 2982,
        kerbWeightKg: 1940,
        bootCapacityL: 530,
        sources: [
          {
            title: 'BMW M5 Competition Specification Sheet',
            url: 'https://www.press.bmwgroup.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'Dynamic Stability Control (DSC) with M Dynamic Mode',
        interiorHighlights:
          'M multifunction seats, Merino leather options, BMW Live Cockpit Professional',
        exteriorHighlights:
          'Gloss black kidney grille, quad M exhaust finishers, 20-inch M forged wheels',
        infotainment: 'iDrive with Apple CarPlay & Android Auto support',
        trims: ['M5 Standard', 'M5 Competition'],
        sources: [
          {
            title: 'BMW Group PressClub',
            url: 'https://www.press.bmwgroup.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: [
        'Superb straight-line traction with M xDrive',
        'Everyday executive practicality with 530 L boot',
      ],
      cons: [
        'Heavier than rear-drive predecessors',
        'Top speed limited to 250 km/h without M Driver’s Package',
      ],
      priceRange: null,
      isFeatured: true,
    },
    {
      mfgSlug: 'porsche',
      model: '911 GT3',
      generation: '992.1',
      slug: '911-gt3-992',
      productionYears: { start: 2021, end: 2024 },
      vehicleCategory: 'Track-Focused Sports Car',
      overview:
        'The 992-generation Porsche 911 GT3 introduces a double-wishbone front axle derived from motorsport alongside a 9,000 rpm naturally aspirated 4.0-litre flat-six.',
      images: [
        {
          url: '/images/showcase/porsche-gt3rs-mcw.jpg',
          alt: 'Porsche 911 GT3 showroom reference',
        },
      ],
      keyFeatures: [
        '9,000 rpm naturally aspirated flat-six',
        'Double-wishbone front suspension',
        'Swan-neck rear wing',
      ],
      engine: {
        type: '4.0-litre Naturally Aspirated Flat-Six',
        capacityCc: 3996,
        cylinders: 6,
        maxPowerHp: 503,
        maxTorqueNm: 470,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'Porsche Newsroom — 911 GT3 (992) Technical Data',
            url: 'https://newsroom.porsche.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 3.4,
        topSpeedKmh: 318,
        transmission: '7-speed PDK (6-speed GT Manual optional)',
        drivetrain: 'RWD',
        sources: [
          {
            title: 'Porsche Newsroom — 911 GT3 (992)',
            url: 'https://newsroom.porsche.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4573,
        widthMm: 1852,
        heightMm: 1279,
        wheelbaseMm: 2457,
        kerbWeightKg: 1435,
        bootCapacityL: null,
        sources: [
          {
            title: 'Porsche Newsroom — 911 GT3 Dimensions',
            url: 'https://newsroom.porsche.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'Porsche Stability Management (PSM) with Track Screen mode',
        interiorHighlights: 'GT3 sports steering wheel, optional full bucket seats in CFRP',
        exteriorHighlights: 'CFRP front lid and swan-neck rear wing',
        infotainment: 'Porsche Communication Management (PCM)',
        trims: ['GT3 (PDK / Manual)', 'GT3 with Touring Package'],
        sources: [
          {
            title: 'Porsche Newsroom',
            url: 'https://newsroom.porsche.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: [
        '9,000 rpm naturally aspirated flat-six soundtrack',
        'Motorsport-derived front suspension precision',
      ],
      cons: ['Firm ride calibration on rough public roads', 'Limited cabin luggage capacity'],
      priceRange: null,
      isFeatured: true,
    },
    {
      mfgSlug: 'nissan',
      model: 'GT-R',
      generation: 'R35 NISMO',
      slug: 'gt-r-r35-nismo',
      productionYears: { start: 2015, end: 2024 },
      vehicleCategory: 'Sports Car / Supercar',
      overview:
        'Hand-assembled by Nissan takumi craftsmen, the R35 GT-R NISMO uses a 3.8-litre twin-turbo V6 paired with the ATTESA ET-S all-wheel-drive transaxle system.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'Nissan GT-R R35 NISMO reference' },
      ],
      keyFeatures: [
        'Takumi hand-built VR38DETT V6',
        'GT3-spec turbochargers',
        'ATTESA ET-S rear-transaxle AWD',
      ],
      engine: {
        type: '3.8-litre Twin-Turbocharged V6 (VR38DETT)',
        capacityCc: 3799,
        cylinders: 6,
        maxPowerHp: 600,
        maxTorqueNm: 652,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'Nissan Newsroom — GT-R NISMO Press Kit',
            url: 'https://usa.nissannews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: null,
        topSpeedKmh: null,
        transmission: '6-speed dual-clutch rear transaxle',
        drivetrain: 'AWD (ATTESA ET-S)',
        sources: [
          {
            title: 'Nissan Newsroom — GT-R NISMO Specifications',
            url: 'https://usa.nissannews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4699,
        widthMm: 1895,
        heightMm: 1369,
        wheelbaseMm: 2779,
        kerbWeightKg: 1753,
        bootCapacityL: 249,
        sources: [
          {
            title: 'Nissan Newsroom — GT-R Dimensions',
            url: 'https://usa.nissannews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: null,
        interiorHighlights: 'Recaro carbon-backed seats with Alcantara trim',
        exteriorHighlights: 'Carbon-fibre bumpers, roof, and rear spoiler',
        infotainment: 'NissanConnect with performance telemetry display',
        trims: ['NISMO'],
        sources: [
          {
            title: 'Nissan Newsroom',
            url: 'https://usa.nissannews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: ['Relentless all-weather AWD traction', 'Hand-built engine provenance'],
      cons: [
        'Aging interior architecture compared to newer rivals',
        'Stiff NISMO suspension setup',
      ],
      priceRange: null,
      isFeatured: true,
    },
    {
      mfgSlug: 'honda',
      model: 'Civic Type R',
      generation: 'FL5',
      slug: 'civic-type-r-fl5',
      productionYears: { start: 2022, end: null },
      vehicleCategory: 'Hot Hatch',
      overview:
        'The FL5-generation Honda Civic Type R pairs the K20C1 2.0-litre VTEC Turbo engine exclusively with a 6-speed rev-matching manual gearbox and helical limited-slip differential.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'Honda Civic Type R FL5 reference' },
      ],
      keyFeatures: [
        'K20C1 2.0L VTEC Turbo',
        '6-speed manual with rev-match control',
        'Helical limited-slip differential',
      ],
      engine: {
        type: '2.0-litre VTEC Turbocharged Inline-4 (K20C1)',
        capacityCc: 1996,
        cylinders: 4,
        maxPowerHp: 315,
        maxTorqueNm: 420,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'Honda News — Civic Type R Press Specifications',
            url: 'https://hondanews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 5.4,
        topSpeedKmh: 275,
        transmission: '6-speed manual',
        drivetrain: 'FWD (Helical LSD)',
        sources: [
          {
            title: 'Honda Civic Type R Official Specifications',
            url: 'https://hondanews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4595,
        widthMm: 1890,
        heightMm: 1407,
        wheelbaseMm: 2735,
        kerbWeightKg: 1429,
        bootCapacityL: null,
        sources: [
          {
            title: 'Honda News — FL5 Technical Dimensions',
            url: 'https://hondanews.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'Honda Sensing suite standard across trims',
        interiorHighlights: 'Type R red bucket seats, aluminium shift knob, +R data logger',
        exteriorHighlights: 'Triple-outlet center exhaust and die-cast aluminium rear wing',
        infotainment: 'Honda LogR 2.0 performance telemetry + 9-inch touchscreen',
        trims: ['Type R'],
        sources: [{ title: 'Honda News', url: 'https://hondanews.com', accessedAt: ACCESSED_DATE }],
      },
      pros: ['Benchmark manual transmission feel', 'Five-door hatchback usability'],
      cons: ['Front-wheel-drive launch traction limits in wet conditions', 'No automatic option'],
      priceRange: null,
      isFeatured: true,
    },
    {
      mfgSlug: 'toyota',
      model: 'GR86',
      generation: 'ZN8',
      slug: 'gr86-zn8',
      productionYears: { start: 2021, end: null },
      vehicleCategory: 'Sports Coupe',
      overview:
        'Developed by TOYOTA GAZOO Racing, the ZN8 GR86 retains a compact, lightweight rear-wheel-drive chassis with a 2.4-litre naturally aspirated flat-four boxer engine.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'Toyota GR86 ZN8 reference' },
      ],
      keyFeatures: [
        '2.4L D-4S flat-four boxer engine',
        'Torsen limited-slip differential',
        'Low center of gravity',
      ],
      engine: {
        type: '2.4-litre Naturally Aspirated Boxer-4 (FA24)',
        capacityCc: 2387,
        cylinders: 4,
        maxPowerHp: 231,
        maxTorqueNm: 250,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'TOYOTA GAZOO Racing — GR86 Specifications',
            url: 'https://toyotagazooracing.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 6.3,
        topSpeedKmh: 226,
        transmission: '6-speed manual (6-speed automatic optional)',
        drivetrain: 'RWD (Torsen LSD)',
        sources: [
          {
            title: 'Toyota UK / GAZOO Racing Press Release',
            url: 'https://toyotagazooracing.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4265,
        widthMm: 1775,
        heightMm: 1310,
        wheelbaseMm: 2575,
        kerbWeightKg: 1276,
        bootCapacityL: null,
        sources: [
          {
            title: 'TOYOTA GAZOO Racing — GR86 Dimensions',
            url: 'https://toyotagazooracing.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'Track mode VSC calibration',
        interiorHighlights: 'Digital TFT cluster with Track display mode',
        exteriorHighlights: 'Aluminium roof panel, front fenders, and functional air curtains',
        infotainment: '8-inch multimedia system with smartphone integration',
        trims: ['Manual', 'Automatic'],
        sources: [
          {
            title: 'TOYOTA GAZOO Racing',
            url: 'https://toyotagazooracing.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: ['Lightweight 1,276 kg kerb weight', 'Balanced RWD handling'],
      cons: [
        'Compact rear seats suited primarily for occasional use',
        'Modest torque compared to turbocharged rivals',
      ],
      priceRange: null,
      isFeatured: false,
    },
    {
      mfgSlug: 'mercedes-benz',
      model: 'AMG GT 63',
      generation: 'C192 (4MATIC+)',
      slug: 'amg-gt-63-c192',
      productionYears: { start: 2023, end: null },
      vehicleCategory: 'Grand Tourer / Sports Car',
      overview:
        'The second-generation C192 Mercedes-AMG GT 63 Coupé adopts a 2+2 seating layout and AMG Performance 4MATIC+ variable all-wheel drive paired with a handcrafted 4.0-litre V8 biturbo.',
      images: [
        {
          url: '/images/placeholders/realcar-studio.svg',
          alt: 'Mercedes-AMG GT 63 C192 reference',
        },
      ],
      keyFeatures: [
        'Handcrafted M177 4.0L V8 biturbo',
        'AMG ACTIVE RIDE CONTROL suspension',
        'AMG Performance 4MATIC+ AWD',
      ],
      engine: {
        type: '4.0-litre V8 Biturbo (M177)',
        capacityCc: 3982,
        cylinders: 8,
        maxPowerHp: 585,
        maxTorqueNm: 800,
        fuelType: 'Petrol',
        sources: [
          {
            title: 'Mercedes-AMG Media — AMG GT 63 4MATIC+ Coupé',
            url: 'https://www.mercedes-amg.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 3.2,
        topSpeedKmh: 315,
        transmission: 'AMG SPEEDSHIFT MCT 9G (9-speed)',
        drivetrain: 'AWD (AMG Performance 4MATIC+)',
        sources: [
          {
            title: 'Mercedes-AMG Official Specifications',
            url: 'https://www.mercedes-amg.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4728,
        widthMm: 1984,
        heightMm: 1354,
        wheelbaseMm: 2700,
        kerbWeightKg: 1970,
        bootCapacityL: 321,
        sources: [
          {
            title: 'Mercedes-AMG C192 Technical Data',
            url: 'https://www.mercedes-amg.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'Active rear-axle steering and active aerodynamics standard',
        interiorHighlights: '2+2 cabin layout with 11.9-inch portrait MBUX display',
        exteriorHighlights: 'Active Panamericana airpanel and retractable rear spoiler',
        infotainment: 'MBUX with AMG TRACK PACE',
        trims: ['GT 63 4MATIC+', 'GT 63 S E PERFORMANCE'],
        sources: [
          {
            title: 'Mercedes-AMG Media',
            url: 'https://www.mercedes-amg.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: ['321 L hatchback boot with 2+2 versatility', '800 Nm V8 torque across wide rev band'],
      cons: ['Significant 1,970 kg kerb weight', 'Wide 1,984 mm body in tight urban streets'],
      priceRange: null,
      isFeatured: false,
    },
    {
      mfgSlug: 'ferrari',
      model: 'SF90 Stradale',
      generation: 'F173',
      slug: 'sf90-stradale',
      productionYears: { start: 2019, end: 2024 },
      vehicleCategory: 'Plug-in Hybrid Supercar',
      overview:
        'Ferrari’s first series-production plug-in hybrid combines a 780 cv twin-turbo V8 with three electric motors for 1,000 cv combined output and all-wheel torque vectoring.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'Ferrari SF90 Stradale reference' },
      ],
      keyFeatures: [
        '1,000 cv (986 hp) PHEV system output',
        'Three electric motors (E4WD)',
        '8-speed F1 dual-clutch gearbox',
      ],
      engine: {
        type: '4.0-litre Twin-Turbo V8 + 3 Electric Motors (PHEV)',
        capacityCc: 3990,
        cylinders: 8,
        maxPowerHp: 986,
        maxTorqueNm: 800,
        fuelType: 'Plug-in Hybrid (Petrol / Electric)',
        sources: [
          {
            title: 'Ferrari Official — SF90 Stradale Technical Specs',
            url: 'https://www.ferrari.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 2.5,
        topSpeedKmh: 340,
        transmission: '8-speed F1 dual-clutch',
        drivetrain: 'AWD (E4WD)',
        sources: [
          {
            title: 'Ferrari Official — SF90 Stradale',
            url: 'https://www.ferrari.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4710,
        widthMm: 1972,
        heightMm: 1186,
        wheelbaseMm: 2650,
        kerbWeightKg: null,
        bootCapacityL: null,
        sources: [
          {
            title: 'Ferrari Official — SF90 Stradale Dimensions (1,570 kg dry weight)',
            url: 'https://www.ferrari.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'eSSC (electronic Side Slip Control) with front RAC-e torque vectoring',
        interiorHighlights: '16-inch curved digital cluster and capacitive steering controls',
        exteriorHighlights: 'Shut-off Gurney active rear aero flap',
        infotainment: 'Digital cockpit display with eManettino modes',
        trims: ['Standard', 'Assetto Fiorano'],
        sources: [
          { title: 'Ferrari Official', url: 'https://www.ferrari.com', accessedAt: ACCESSED_DATE },
        ],
      },
      pros: ['2.5s 0–100 km/h acceleration', '25 km silent electric-only driving mode'],
      cons: ['Minimal luggage space', 'Complex capacitive cockpit controls'],
      priceRange: null,
      isFeatured: true,
    },
    {
      mfgSlug: 'lamborghini',
      model: 'Revuelto',
      generation: 'LB744',
      slug: 'revuelto',
      productionYears: { start: 2023, end: null },
      vehicleCategory: 'V12 Hybrid Flagship Supercar',
      overview:
        'The Lamborghini Revuelto introduces an all-new carbon monofuselage chassis housing a 6.5-litre naturally aspirated V12 and three electric motors for 1,015 CV total output.',
      images: [
        { url: '/images/placeholders/realcar-studio.svg', alt: 'Lamborghini Revuelto reference' },
      ],
      keyFeatures: [
        '6.5L naturally aspirated V12 + 3 electric motors',
        '1,015 CV combined system power',
        'Carbon monofuselage chassis',
      ],
      engine: {
        type: '6.5-litre Naturally Aspirated V12 + 3 Electric Motors (HPEV)',
        capacityCc: 6498,
        cylinders: 12,
        maxPowerHp: 1001,
        maxTorqueNm: 725,
        fuelType: 'Plug-in Hybrid (Petrol / Electric)',
        sources: [
          {
            title: 'Automobili Lamborghini — Revuelto Technical Specifications',
            url: 'https://www.lamborghini.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      performance: {
        zeroToHundredSec: 2.5,
        topSpeedKmh: 350,
        transmission: '8-speed transverse dual-clutch',
        drivetrain: 'AWD (HPEV)',
        sources: [
          {
            title: 'Automobili Lamborghini — Revuelto',
            url: 'https://www.lamborghini.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      dimensions: {
        lengthMm: 4947,
        widthMm: 2033,
        heightMm: 1160,
        wheelbaseMm: 2779,
        kerbWeightKg: 1772,
        bootCapacityL: null,
        sources: [
          {
            title: 'Automobili Lamborghini — Revuelto Dimensions',
            url: 'https://www.lamborghini.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      efficiencyAndOther: {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: 'LDVI 2.0 (Lamborghini Dinamica Veicolo Integrata) torque vectoring',
        interiorHighlights: 'Three-screen HMI layout including passenger display',
        exteriorHighlights: 'Scissor doors and exposed hexagonal V12 bay',
        infotainment: '8.4-inch vertical central touchscreen + 12.3-inch instrument cluster',
        trims: ['Revuelto'],
        sources: [
          {
            title: 'Automobili Lamborghini',
            url: 'https://www.lamborghini.com',
            accessedAt: ACCESSED_DATE,
          },
        ],
      },
      pros: [
        '9,500 rpm naturally aspirated V12 character',
        '8-speed DCT replaces single-clutch gearbox',
      ],
      cons: ['Very wide 2,266 mm width with mirrors', 'Minimal front luggage compartment'],
      priceRange: null,
      isFeatured: true,
    },
  ];

  const realCarMap = new Map<string, string>();
  for (const car of realCarDefs) {
    const doc = await RealCar.findOneAndUpdate(
      { slug: car.slug },
      {
        manufacturer: mfgMap.get(car.mfgSlug),
        model: car.model,
        generation: car.generation,
        slug: car.slug,
        productionYears: car.productionYears,
        vehicleCategory: car.vehicleCategory,
        overview: car.overview,
        images: car.images,
        keyFeatures: car.keyFeatures,
        engine: car.engine,
        performance: car.performance,
        dimensions: car.dimensions,
        efficiencyAndOther: car.efficiencyAndOther,
        pros: car.pros,
        cons: car.cons,
        priceRange: car.priceRange,
        isFeatured: car.isFeatured,
        isPublished: true,
        lastUpdated: new Date(ACCESSED_DATE),
      },
      { upsert: true, new: true },
    );
    realCarMap.set(car.slug, doc._id.toString());
  }

  // 6. Article Categories & Original Editorial Articles
  const articleCatDefs = [
    {
      name: 'Collector Guides',
      slug: 'collector-guides',
      description: 'Buying, display, and preservation advice for miniature collectors.',
    },
    {
      name: 'Automotive History',
      slug: 'automotive-history',
      description: 'Stories behind legendary full-size performance marques.',
    },
    {
      name: 'Motorsport Tech',
      slug: 'motorsport-tech',
      description: 'Aerodynamics, powertrains, and racing engineering.',
    },
  ];
  const articleCatMap = new Map<string, string>();
  for (const ac of articleCatDefs) {
    const doc = await ArticleCategory.findOneAndUpdate({ slug: ac.slug }, ac, {
      upsert: true,
      new: true,
    });
    articleCatMap.set(ac.slug, doc._id.toString());
  }

  const articles = [
    {
      title: '1:18 vs 1:64 Scale Models: Which Should You Collect?',
      slug: '1-18-vs-1-64-scale-models-guide',
      excerpt:
        'A practical comparison of shelf footprint, interior detailing, budget, and display care between 1:18 centerpiece die-cast cars and 1:64 pocket collectibles.',
      contentHtml: sanitizeRichHtml(`
        <h2>Understanding Die-Cast Scale Ratios</h2>
        <p>Scale ratios express how many times smaller a miniature car is compared with the full-size vehicle. In 1:18 scale, a 4.5-metre coupe measures roughly 25 centimetres long; in 1:64 scale, that same vehicle fits comfortably in the palm of your hand at around 7 centimetres.</p>
        <h2>1:18 Scale: Centerpiece Craftsmanship</h2>
        <ul>
          <li><strong>Detail density:</strong> Opening doors, engine bays, steerable front wheels, and carpeted interiors are common on collector 1:18 models.</li>
          <li><strong>Display space:</strong> Each car needs dedicated acrylic or cabinet shelf space away from direct sunlight.</li>
        </ul>
        <h2>1:64 Scale: Curated Garages in Compact Spaces</h2>
        <ul>
          <li><strong>Accessibility:</strong> Ideal for building themed JDM, Formula 1, or supercar lineups without dedicating an entire room.</li>
          <li><strong>Portability & variety:</strong> Premium 1:64 releases now feature rubber tires, separate headlamps, and metal bases.</li>
        </ul>
      `),
      featuredImage: '/images/placeholders/editorial-studio.svg',
      authorName: 'Mini Car World Editorial',
      catSlug: 'collector-guides',
      tags: ['scales', '1:18', '1:64', 'collecting'],
      relatedCarSlugs: ['911-gt3-992'],
      relatedProductSlugs: ['porsche-911-gt3-rs-mcw-118', 'honda-civic-type-r-fl5-164'],
      seoTitle: '1:18 vs 1:64 Scale Die-Cast Cars | Mini Car World',
      seoDescription:
        'Compare 1:18 and 1:64 miniature car scales for detail, display space, and collector value.',
      status: 'published',
      publishedAt: new Date('2026-12-01'),
    },
    {
      title: 'Best Miniature Cars for Starting a Die-Cast Collection',
      slug: 'best-miniature-cars-for-collectors',
      excerpt:
        'How to choose your first collectible miniature cars by focusing on theme, materials, licensed tooling, and condition grading.',
      contentHtml: sanitizeRichHtml(`
        <h2>Start With a Cohesive Theme</h2>
        <p>Great collections rarely begin by buying everything at once. Many collectors focus on a single marque such as Porsche or Ferrari, a racing class like GT3, or a specific generation of JDM icons.</p>
        <h2>Check Materials and Condition</h2>
        <p>Look for die-cast metal or high-grade composite bodies, clean paint alignment, and intact original packaging ("Mint Boxed") if long-term display value matters to you.</p>
        <h2>Protect Your Models from Dust and UV</h2>
        <p>Store models out of direct tropical sunlight to preserve decals and pastel or metallic paintwork, and dust gently using a soft makeup or camera lens brush.</p>
      `),
      featuredImage: '/images/placeholders/editorial-studio.svg',
      authorName: 'Mini Car World Editorial',
      catSlug: 'collector-guides',
      tags: ['beginners', 'die-cast', 'care'],
      relatedCarSlugs: ['m5-f90'],
      relatedProductSlugs: ['bmw-m3-e30-118', 'bugatti-bolide-track-118'],
      seoTitle: 'Best Miniature Cars for Collectors | Mini Car World',
      seoDescription:
        'Essential tips for selecting, grading, and displaying collectible die-cast cars.',
      status: 'published',
      publishedAt: new Date('2026-12-03'),
    },
    {
      title: 'Evolution of the BMW M Series: From E30 to F90',
      slug: 'evolution-of-the-bmw-m-series',
      excerpt:
        'Tracing how BMW M transformed homologation specials like the E30 M3 into twin-turbocharged all-wheel-drive flagships such as the F90 M5 Competition.',
      contentHtml: sanitizeRichHtml(`
        <h2>Motorsport Homologation Roots</h2>
        <p>BMW M began with racing engineering—lightweight chassis balance, high-revving naturally aspirated engines, and widened arches built to satisfy touring-car regulations.</p>
        <h2>Modern TwinPower Turbo & M xDrive Era</h2>
        <p>By the F90 M5 Competition generation, BMW M paired a 4.4-litre twin-turbo V8 producing 625 hp and 750 Nm with selectable M xDrive all-wheel drive, combining sub-3.5-second acceleration with four-door grand touring comfort.</p>
      `),
      featuredImage: '/images/placeholders/editorial-studio.svg',
      authorName: 'Mini Car World Editorial',
      catSlug: 'automotive-history',
      tags: ['bmw', 'm-series', 'f90', 'e30'],
      relatedCarSlugs: ['m5-f90'],
      relatedProductSlugs: ['bmw-m3-e30-118', 'bmw-m5-f90-competition-143'],
      seoTitle: 'Evolution of the BMW M Series | Mini Car World',
      seoDescription:
        'Explore how BMW M evolved from classic touring-car icons to the F90 M5 Competition.',
      status: 'published',
      publishedAt: new Date('2026-12-05'),
    },
    {
      title: 'Nissan GT-R Generations: Why the R35 Redefined the Supercar',
      slug: 'nissan-gtr-generations-r35',
      excerpt:
        'A look at how Nissan’s hand-assembled VR38DETT twin-turbo V6 and ATTESA ET-S rear transaxle challenged established European exotics.',
      contentHtml: sanitizeRichHtml(`
        <h2>From Skyline Heritage to Standalone GT-R</h2>
        <p>When the R35 GT-R debuted, it dropped the Skyline badge to become Nissan’s dedicated global flagship—built around a transaxle AWD layout for balanced front-to-rear weight distribution.</p>
        <h2>Takumi Craftsmanship</h2>
        <p>Every R35 VR38DETT 3.8-litre twin-turbo V6 is hand-assembled by a master technician in Yokohama, culminating in the 600 hp NISMO variant with GT3-derived turbochargers.</p>
      `),
      featuredImage: '/images/placeholders/editorial-studio.svg',
      authorName: 'Mini Car World Editorial',
      catSlug: 'automotive-history',
      tags: ['nissan', 'gt-r', 'r35', 'jdm'],
      relatedCarSlugs: ['gt-r-r35-nismo'],
      relatedProductSlugs: ['nissan-gtr-r35-nismo-124'],
      seoTitle: 'Nissan GT-R Generations & R35 NISMO | Mini Car World',
      seoDescription: 'How the R35 Nissan GT-R NISMO combined takumi engineering and AWD grip.',
      status: 'published',
      publishedAt: new Date('2026-12-06'),
    },
    {
      title: 'Formula 1 Car Technology: Ground Effect & Hybrid Power Units (Draft)',
      slug: 'formula-1-car-technology-overview',
      excerpt:
        'An introductory look at modern Formula 1 aerodynamics and hybrid energy recovery—saved as draft pending full technical citations.',
      contentHtml: sanitizeRichHtml(
        '<p>Draft editorial pending verified FIA technical regulation citations.</p>',
      ),
      featuredImage: '/images/placeholders/editorial-studio.svg',
      authorName: 'Mini Car World Editorial',
      catSlug: 'motorsport-tech',
      tags: ['formula-1', 'aerodynamics'],
      relatedCarSlugs: [],
      relatedProductSlugs: ['scuderia-f1-75-143'],
      seoTitle: 'Formula 1 Car Technology | Mini Car World',
      seoDescription: 'Overview of Formula 1 aerodynamics and hybrid engineering.',
      status: 'draft',
      publishedAt: null,
    },
  ];

  for (const a of articles) {
    await Article.findOneAndUpdate(
      { slug: a.slug },
      {
        title: a.title,
        slug: a.slug,
        excerpt: a.excerpt,
        contentHtml: a.contentHtml,
        featuredImage: a.featuredImage,
        authorName: a.authorName,
        category: articleCatMap.get(a.catSlug),
        tags: a.tags,
        relatedCars: a.relatedCarSlugs.map((s) => realCarMap.get(s)).filter(Boolean),
        relatedProducts: a.relatedProductSlugs.map((s) => productMap.get(s)).filter(Boolean),
        seoTitle: a.seoTitle,
        seoDescription: a.seoDescription,
        status: a.status,
        publishedAt: a.publishedAt,
      },
      { upsert: true, new: true },
    );
  }

  // 7. FAQs
  const faqDefs = [
    {
      question: 'Are all miniature car prices listed in Sri Lankan Rupees (LKR)?',
      answer:
        'Yes. Every collectible miniature car, delivery charge, and checkout summary on Mini Car World is priced and calculated in LKR.',
      category: 'Orders & Pricing',
      sortOrder: 1,
    },
    {
      question: 'What payment methods do you accept?',
      answer:
        'Depending on store settings, we support Cash on Delivery (COD), Bank Transfer (confirmed after verification), and PayHere online payments.',
      category: 'Payments',
      sortOrder: 2,
    },
    {
      question: 'How do you verify Real Cars specifications?',
      answer:
        'Every full-size vehicle specification is generation-specific and recorded only when backed by a cited manufacturer press release or reputable reference. Unverified fields are marked "Not available".',
      category: 'Real Cars Encyclopedia',
      sortOrder: 3,
    },
    {
      question: 'Can I browse products without creating an account?',
      answer:
        'Yes. You can browse all miniature cars, real cars, comparisons, and articles and build a guest cart freely. Signing in is only required at checkout.',
      category: 'Shopping',
      sortOrder: 4,
    },
    {
      question: 'How are collectible models packed for delivery?',
      answer:
        'Models are cushioned in bubble wrap inside rigid double-walled cartons to protect delicate mirrors, wings, and display boxes during courier transit.',
      category: 'Shipping & Packaging',
      sortOrder: 5,
    },
  ];

  for (const f of faqDefs) {
    await FAQ.findOneAndUpdate(
      { question: f.question },
      { ...f, isPublished: true },
      { upsert: true, new: true },
    );
  }

  // 8. AdSense Placements (Section 12)
  const adDefs = [
    {
      slotKey: 'home_below_hero',
      pageType: 'home',
      label: 'Homepage Below Hero',
      minHeightPx: 100,
    },
    {
      slotKey: 'home_mid_section',
      pageType: 'home',
      label: 'Homepage Mid Section',
      minHeightPx: 100,
    },
    {
      slotKey: 'home_above_footer',
      pageType: 'home',
      label: 'Homepage Above Footer',
      minHeightPx: 100,
    },
    { slotKey: 'shop_above_grid', pageType: 'shop', label: 'Shop Above Grid', minHeightPx: 96 },
    { slotKey: 'shop_sidebar', pageType: 'shop', label: 'Shop Desktop Sidebar', minHeightPx: 250 },
    { slotKey: 'shop_bottom', pageType: 'shop', label: 'Shop Bottom', minHeightPx: 100 },
    {
      slotKey: 'product_below_info',
      pageType: 'product',
      label: 'Product Below Info',
      minHeightPx: 100,
    },
    {
      slotKey: 'product_mid',
      pageType: 'product',
      label: 'Product Between Reviews & Related',
      minHeightPx: 100,
    },
    {
      slotKey: 'real_cars_above',
      pageType: 'real_cars',
      label: 'Real Cars Above Listings',
      minHeightPx: 96,
    },
    {
      slotKey: 'real_cars_sidebar',
      pageType: 'real_cars',
      label: 'Real Cars Sidebar',
      minHeightPx: 250,
    },
    {
      slotKey: 'car_detail_mid',
      pageType: 'car_detail',
      label: 'Car Detail Between Overview & Specs',
      minHeightPx: 100,
    },
    {
      slotKey: 'car_detail_bottom',
      pageType: 'car_detail',
      label: 'Car Detail Near Related Vehicles',
      minHeightPx: 100,
    },
    {
      slotKey: 'blog_below_heading',
      pageType: 'blog',
      label: 'Blog Below Heading',
      minHeightPx: 96,
    },
    {
      slotKey: 'blog_in_article',
      pageType: 'blog',
      label: 'Blog In-Article Break',
      minHeightPx: 100,
    },
    { slotKey: 'blog_sidebar', pageType: 'blog', label: 'Blog Sidebar', minHeightPx: 250 },
    { slotKey: 'blog_end', pageType: 'blog', label: 'Blog End of Article', minHeightPx: 100 },
    {
      slotKey: 'static_page_banner',
      pageType: 'static',
      label: 'Static & Compare Pages Banner',
      minHeightPx: 100,
    },
  ];

  for (const ad of adDefs) {
    await AdPlacement.findOneAndUpdate(
      { slotKey: ad.slotKey },
      { ...ad, enabled: true },
      { upsert: true, new: true },
    );
  }

  // 9. SiteSettings Singleton
  await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        storeName: 'Mini Car World',
        contactEmail: 'hello@minicarworld.lk',
        contactPhone: '+94 11 234 5678',
        storeAddress: 'Colombo, Sri Lanka',
        paymentMethods: {
          codEnabled: true,
          bankTransferEnabled: true,
          payhereEnabled: true,
        },
        bankDetails: {
          bankName: 'Commercial Bank of Ceylon',
          accountName: 'Mini Car World (Pvt) Ltd',
          accountNumber: '1000-2345-6789 (Configure in Admin)',
          branch: 'Colombo City Branch',
        },
        deliveryFeeRules: {
          flatFeeLkr: 450,
          freeDeliveryThresholdLkr: 15000,
        },
        adsensePublisherId: '',
        homepageContent: {
          heroTitle: 'Welcome to Mini Car World',
          heroSubtitle:
            "Discover collectible miniature cars and explore the world's most iconic automobiles.",
          whyChooseUs: [
            {
              title: 'Curated Collector Scales',
              description: 'Authentic 1:18, 1:24, 1:43, and 1:64 models inspected before dispatch.',
            },
            {
              title: 'Source-Verified Real Auto Data',
              description:
                'Every full-size vehicle spec sheet cites manufacturer sources with zero guesswork.',
            },
            {
              title: 'Islandwide Sri Lankan Delivery',
              description:
                'Protective collector-grade packaging with COD, Bank Transfer, and PayHere.',
            },
          ],
          showCustomerReviews: true,
        },
      },
    },
    { upsert: true, new: true },
  );
}
