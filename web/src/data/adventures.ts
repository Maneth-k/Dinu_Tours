export type AdventureCategory = "water" | "hiking" | "canyoning";
export type AdventureDifficulty = "beginner" | "moderate" | "challenging";

export interface AdventureStep {
  phase: string;
  title: string;
  detail: string;
}

export interface AdventureExperience {
  id: string;
  category: AdventureCategory;
  difficulty: AdventureDifficulty;
  title: string;
  tagline: string;
  region: string;
  locationDetail: string;
  durationLabel: string;
  metricPrimaryLabel: string;
  metricPrimaryValue: string;
  metricSecondaryLabel: string;
  metricSecondaryValue: string;
  minAge: number;
  bestSeason: string;
  pricePerPersonLkr: number;
  image: "/imgs/white-water-rafting-in-kitulgala.jpg" | "/imgs/hiking.jpg";
  imageAlt: string;
  imagePositionClass: string;
  /** Scale applied to cleanly crop source photo edges without distortion */
  imageScaleClass: string;
  hoverScaleClass: string;
  featured?: boolean;
  builderPresetId: string;
  summary: string;
  highlights: string[];
  includedGear: string[];
  whatToBring: string[];
  timeline: AdventureStep[];
}

export interface SeasonRegionRow {
  id: string;
  region: string;
  terrain: string;
  bestWindow: string;
  /** 12-month suitability rating: 2 = prime, 1 = good/lush, 0 = monsoon caution */
  months: [
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
    0 | 1 | 2,
  ];
  note: string;
}

export const ADVENTURE_PICKUP_HUBS = [
  "Colombo / BIA",
  "Kandy",
  "Ella",
  "Galle / Mirissa",
] as const;

export type AdventurePickupHub = (typeof ADVENTURE_PICKUP_HUBS)[number];

export const ADVENTURES: AdventureExperience[] = [
  {
    id: "kitulgala-rafting",
    category: "water",
    difficulty: "beginner",
    title: "Kitulgala White-Water Rafting",
    tagline: "Kelani River · 5 major & 4 minor rapids",
    region: "Kitulgala Rainforest",
    locationDetail: "Upper Kelani River Gorge",
    durationLabel: "2.5 hrs",
    metricPrimaryLabel: "River Grade",
    metricPrimaryValue: "Grade II–III",
    metricSecondaryLabel: "Run Length",
    metricSecondaryValue: "5 km",
    minAge: 10,
    bestSeason: "Year-round",
    pricePerPersonLkr: 14500,
    image: "/imgs/white-water-rafting-in-kitulgala.jpg",
    imageAlt:
      "Rafters in helmets and buoyancy vests paddling through frothy white-water rapids on the Kelani River in Kitulgala",
    imagePositionClass: "object-center",
    imageScaleClass: "scale-[1.16]",
    hoverScaleClass: "group-hover:scale-[1.21]",
    featured: true,
    builderPresetId: "misty-ella",
    summary:
      "Paddle five named rainforest rapids along the emerald Kelani River with an IRF-trained river guide, followed by a calm flat-water drift past river boulders and overhanging canopy.",
    highlights: [
      "Five named Grade II–III rapids including Head Chopper and Virgin's Breast",
      "Dedicated river guide plus safety kayaker escort on high-flow days",
      "Calm jungle canyon float and riverside Ceylon tea finish",
    ],
    includedGear: [
      "Certified white-water helmet & high-buoyancy PFD vest",
      "Modern self-bailing inflatable raft & carbon/alloy paddles",
      "Waterproof dry bag stowed in your private TrueWay vehicle",
      "Riverside changing room, showers & fresh king coconut",
    ],
    whatToBring: [
      "Quick-dry swimwear or shorts and synthetic T-shirt",
      "Secure water sandals or old trainers (no loose flip-flops)",
      "Dry change of clothes and towel left with your chauffeur",
      "Reef-safe sunscreen and strap for prescription glasses",
    ],
    timeline: [
      {
        phase: "01 · Arrival",
        title: "Riverside Base & Safety Briefing",
        detail:
          "Meet your lead river marshal at the Kitulgala base camp, stow valuables in your private A/C vehicle, and get fitted with helmet and vest.",
      },
      {
        phase: "02 · Launch",
        title: "Paddle Drills & First Rapids",
        detail:
          "Practice synchronized forward, back, and high-side commands in calm water before dropping into the first boulder chute.",
      },
      {
        phase: "03 · Gorge Run",
        title: "5 km Kelani Rapids & Canyon Swim",
        detail:
          "Navigate five major and four minor rapids framed by lowland rainforest, finishing with an optional calm-pool body float.",
      },
      {
        phase: "04 · Finish",
        title: "Hot Shower & Sri Lankan Rice-and-Curry",
        detail:
          "Change into dry clothes at the riverbank lodge with fresh local refreshments before continuing toward Kandy, Ella, or Colombo.",
      },
    ],
  },
  {
    id: "waterfall-cascade-trek",
    category: "hiking",
    difficulty: "beginner",
    title: "Highland Waterfall & Cloud-Forest Trek",
    tagline: "Hidden cascades · Natural plunge pools",
    region: "Central Highlands",
    locationDetail: "Ramboda & Ella Gorge Trails",
    durationLabel: "4 hrs",
    metricPrimaryLabel: "Trail Length",
    metricPrimaryValue: "7.5 km",
    metricSecondaryLabel: "Elevation",
    metricSecondaryValue: "+420 m",
    minAge: 8,
    bestSeason: "Dec – May · Jul – Sep",
    pricePerPersonLkr: 13000,
    image: "/imgs/hiking.jpg",
    imageAlt:
      "Hiker standing on river boulders facing a towering misty waterfall beneath dark highland cliffs",
    imagePositionClass: "object-[32%_46%]",
    imageScaleClass: "scale-100",
    hoverScaleClass: "group-hover:scale-[1.05]",
    featured: true,
    builderPresetId: "misty-ella",
    summary:
      "Follow quiet tea-estate footpaths into mist-draped highland ravines to reach secluded rock-wall waterfalls, swimming pools, and cool montane forest outlooks away from highway crowds.",
    highlights: [
      "Private local naturalist leading off-highway estate and forest tracks",
      "Direct approach to multi-tier highland cascades with cool plunge pools",
      "One-way trail logistics: your chauffeur meets you directly at the finish",
    ],
    includedGear: [
      "Licensed mountain trail guide & first-aid trail kit",
      "Lightweight trekking poles and leech socks during wet months",
      "Refillable chilled spring water & local banana/jaggery snacks",
      "Private point-to-point A/C vehicle pickup at the trail exit",
    ],
    whatToBring: [
      "Grippy trail shoes or hiking boots with ankle support",
      "Breathable light rain shell for mountain mist",
      "Swimwear and compact microfiber towel for waterfall pools",
      "Small daypack and camera with weather protection",
    ],
    timeline: [
      {
        phase: "01 · Trailhead",
        title: "Early Morning Estate Ascent",
        detail:
          "Start while valley mist still clings to the tea terraces for cool temperatures and clear panoramic views.",
      },
      {
        phase: "02 · Forest Track",
        title: "Montane Canopy & Birdlife",
        detail:
          "Cross wooden footbridges and moss-lined boulder creeks as your guide points out endemic highland birds and spice trees.",
      },
      {
        phase: "03 · Cascade",
        title: "Waterfall Amphitheater & Plunge",
        detail:
          "Arrive beneath the towering rock-wall cascade for unhurried photography, trail fruit, and a refreshing mountain swim.",
      },
      {
        phase: "04 · Pick-up",
        title: "Village Exit & Chauffeur Transfer",
        detail:
          "Exit along a gentle ridge path straight to your waiting vehicle stocked with dry towels and hot Ceylon tea.",
      },
    ],
  },
  {
    id: "rainforest-canyoning",
    category: "canyoning",
    difficulty: "moderate",
    title: "Kataran Oya Canyoning & Waterfall Slides",
    tagline: "Natural stone chutes · Confidence jumps",
    region: "Kitulgala Rainforest",
    locationDetail: "Kataran Oya Tributary",
    durationLabel: "3 hrs",
    metricPrimaryLabel: "Jumps & Slides",
    metricPrimaryValue: "7 pools",
    metricSecondaryLabel: "Max Drop",
    metricSecondaryValue: "6 m optional",
    minAge: 12,
    bestSeason: "Jan – Apr · Jul – Nov",
    pricePerPersonLkr: 16500,
    image: "/imgs/white-water-rafting-in-kitulgala.jpg",
    imageAlt:
      "Adventure group navigating white-water chutes and river boulders in Kitulgala",
    imagePositionClass: "object-[72%_42%]",
    imageScaleClass: "scale-[1.18]",
    hoverScaleClass: "group-hover:scale-[1.23]",
    builderPresetId: "misty-ella",
    summary:
      "Hike 1.5 km into a clear mountain stream and descend back through polished granite chutes, emerald rock pools, and optional cliff confidence jumps - every drop has a walk-around line.",
    highlights: [
      "Seven emerald rainforest rock pools fed by crystal mountain springs",
      "Smooth natural stone slides and optional 3 m to 6 m confidence jumps",
      "Small private group pacing with zero rush and full helmet/vest protection",
    ],
    includedGear: [
      "Impact helmet, buoyancy vest & canyon harness where required",
      "Certified canyoning lead + spotter guide at every jump pool",
      "Dry-bag escort for action cameras and essential items",
      "Fresh seasonal fruit platter and warm shower at base camp",
    ],
    whatToBring: [
      "Athletic swimwear or quick-dry shorts and rash guard",
      "Closed-toe water shoes or well-gripping sneakers",
      "Dry change of clothes left safely in your chauffeur's car",
      "Action camera with wrist tether or chest mount",
    ],
    timeline: [
      {
        phase: "01 · Hike In",
        title: "Rainforest Stream Approach",
        detail:
          "Walk through rubber and spice groves to the upper pools of Kataran Oya while your guide inspects current flow.",
      },
      {
        phase: "02 · Slides",
        title: "Granite Chutes & Pool Traverses",
        detail:
          "Slide down water-smoothed stone channels into deep clear basins with guides positioned below every chute.",
      },
      {
        phase: "03 · Jumps",
        title: "Confidence Jumps (All Optional)",
        detail:
          "Test 3 m to 6 m rock ledges at your own comfort level, with safe scramble-down routes available at every ledge.",
      },
      {
        phase: "04 · Return",
        title: "Base Camp Refreshments",
        detail:
          "Walk back to the riverside deck for warm towels, fresh king coconut, and your onward private drive.",
      },
    ],
  },
  {
    id: "knuckles-ridge-expedition",
    category: "hiking",
    difficulty: "challenging",
    title: "Knuckles Mountain Range Ridge Expedition",
    tagline: "UNESCO cloud forest · High-altitude crest",
    region: "Knuckles Conservation Forest",
    locationDetail: "Mini World's End & Cloud Ridges",
    durationLabel: "6.5 hrs",
    metricPrimaryLabel: "Distance",
    metricPrimaryValue: "14 km",
    metricSecondaryLabel: "Elevation",
    metricSecondaryValue: "+780 m",
    minAge: 14,
    bestSeason: "Feb – Apr · Jun – Sep",
    pricePerPersonLkr: 24500,
    image: "/imgs/hiking.jpg",
    imageAlt:
      "Mountain trekker pausing beside misty cliffs and cascading highland water",
    imagePositionClass: "object-[65%_35%]",
    imageScaleClass: "scale-[1.04]",
    hoverScaleClass: "group-hover:scale-[1.09]",
    builderPresetId: "cultural-triangle",
    summary:
      "A true full-day alpine-style ridge traverse through Sri Lanka's rugged Knuckles massif - crossing pygmy cloud forest, exposed granite plateaus, terraced mountain villages, and dramatic escarpment drops.",
    highlights: [
      "UNESCO World Heritage wilderness with fewer crowds than Horton Plains",
      "Sweeping 1,500 m+ escarpment views and terraced village lunch stop",
      "4x4 approach transfer from Kandy or Matale included on request",
    ],
    includedGear: [
      "Senior Knuckles conservation trail guide & park entry permits",
      "Trekking poles, leech protection gaiters & mountain first-aid kit",
      "Home-cooked highland village lunch wrapped in lotus leaf",
      "3 L drinking water supply per traveler & private return transfer",
    ],
    whatToBring: [
      "Broken-in hiking boots with solid lugged soles",
      "Moisture-wicking layers plus lightweight wind/rain jacket",
      "Sun hat, sunglasses, and personal blister care",
      "20 L daypack for layers and camera gear",
    ],
    timeline: [
      {
        phase: "01 · 06:30",
        title: "Highland Pass Trailhead",
        detail:
          "Meet your Knuckles tracker above the terraced valleys before midday cloud builds over the eastern crest.",
      },
      {
        phase: "02 · Ascent",
        title: "Pygmy Cloud Forest & Granite Plateau",
        detail:
          "Climb through gnarled mossy forest onto open patana grassland overlooking dramatic central-island valleys.",
      },
      {
        phase: "03 · Summit",
        title: "Escarpment Outlook & Village Lunch",
        detail:
          "Pause on the ridge crest before descending to a remote highland hamlet for warm traditional rice and curry.",
      },
      {
        phase: "04 · Finish",
        title: "Waterfall Cool-Down & Private Return",
        detail:
          "Rinse dusty boots at a mountain stream before your TrueWay Lanka driver carries you back to Kandy or Sigiriya.",
      },
    ],
  },
  {
    id: "kitulgala-full-day-combo",
    category: "water",
    difficulty: "moderate",
    title: "Kitulgala River, Cave & Jungle Full Day",
    tagline: "Rafting + Canyoning + Belilena trail",
    region: "Kitulgala Rainforest",
    locationDetail: "Kelani River & Rainforest Reserve",
    durationLabel: "6 hrs",
    metricPrimaryLabel: "Activities",
    metricPrimaryValue: "3 in 1 day",
    metricSecondaryLabel: "River Grade",
    metricSecondaryValue: "Grade II–III",
    minAge: 12,
    bestSeason: "Year-round",
    pricePerPersonLkr: 26000,
    image: "/imgs/white-water-rafting-in-kitulgala.jpg",
    imageAlt:
      "Team paddling together through foamy white-water rapids on the Kelani River",
    imagePositionClass: "object-[28%_52%]",
    imageScaleClass: "scale-[1.18]",
    hoverScaleClass: "group-hover:scale-[1.23]",
    builderPresetId: "misty-ella",
    summary:
      "Make Kitulgala a complete active transit day between Colombo and the Hill Country: morning white-water rapids, a shaded rainforest stream canyoning session, and riverside lunch before driving up to Kandy or Nuwara Eliya.",
    highlights: [
      "Morning Kelani River white-water run + afternoon stream canyoning",
      "Traditional wood-fired Sri Lankan rice-and-curry lunch overlooking the river",
      "Seamless transit stop: luggage stays locked in your private A/C vehicle",
    ],
    includedGear: [
      "All rafting and canyoning helmets, buoyancy vests & paddles",
      "Dedicated English-speaking river & forest guide team",
      "Fresh riverside Sri Lankan buffet lunch & bottled water",
      "Private showers, lockers & chauffeur waiting throughout",
    ],
    whatToBring: [
      "Two sets of quick-dry athletic wear or swimwear",
      "Grippy water shoes suitable for wet rocks",
      "Towel, dry outfit & warm fleece if continuing up to Nuwara Eliya",
      "Sunscreen and waterproof pouch for phone",
    ],
    timeline: [
      {
        phase: "01 · Morning",
        title: "Grade II–III White-Water Rafting",
        detail:
          "Kick off with the full 5 km Kelani River rapids descent while morning sun filters through the gorge.",
      },
      {
        phase: "02 · Midday",
        title: "Riverside Lunch & Jungle Rest",
        detail:
          "Refuel on freshly cooked local curries, red rice, pol sambol, and tropical fruit above the riverbanks.",
      },
      {
        phase: "03 · Afternoon",
        title: "Stream Canyoning & Canopy Trail",
        detail:
          "Head into Kataran Oya for natural rock slides, emerald plunge pools, and a short rainforest suspension-bridge walk.",
      },
      {
        phase: "04 · Onward",
        title: "Dry Up & Scenic Climb into the Hills",
        detail:
          "Change comfortably at base camp and let your private chauffeur drive you onward to Kandy, Nuwara Eliya, or Colombo.",
      },
    ],
  },
  {
    id: "ella-rock-sunrise-falls",
    category: "hiking",
    difficulty: "moderate",
    title: "Ella Rock & Secret Falls Sunrise Hike",
    tagline: "Dawn ridge summit · Ravana gorge",
    region: "Ella Highlands",
    locationDetail: "Ella Gap & Upper Falls Trail",
    durationLabel: "4.5 hrs",
    metricPrimaryLabel: "Trail Length",
    metricPrimaryValue: "9 km",
    metricSecondaryLabel: "Elevation",
    metricSecondaryValue: "+480 m",
    minAge: 10,
    bestSeason: "Jan – May · Jul – Sep",
    pricePerPersonLkr: 12500,
    image: "/imgs/hiking.jpg",
    imageAlt:
      "Hiker gazing up at a misty waterfall canyon surrounded by lush highland greenery",
    imagePositionClass: "object-[42%_30%]",
    imageScaleClass: "scale-[1.03]",
    hoverScaleClass: "group-hover:scale-[1.08]",
    builderPresetId: "misty-ella",
    summary:
      "Beat the midday heat on a guided dawn climb up Ella Rock through eucalyptus woods and tea ridges, then loop down via a quiet waterfall lookout rarely reached by independent hikers.",
    highlights: [
      "Golden-hour panoramic views straight across Ella Gap and Little Adam's Peak",
      "Local Ella guide who navigates the unmarked tea-estate junctions effortlessly",
      "Post-summit detour to a secluded upper cascade pool and fresh roti breakfast",
    ],
    includedGear: [
      "Licensed local Ella trail guide & route coordination",
      "Fresh highland breakfast pack, hot Ceylon tea & chilled water",
      "Trekking poles available on request for the steeper eucalyptus ascent",
      "Private hotel pickup & drop-off anywhere in Ella",
    ],
    whatToBring: [
      "Light fleece or pullover for the cool 05:30 start",
      "Trail trainers or hiking shoes with firm grip",
      "Headlamp or charged phone torch for the first 20 minutes",
      "Swimwear if you'd like a post-hike waterfall dip",
    ],
    timeline: [
      {
        phase: "01 · 05:30",
        title: "Lantern Start Along the Valley Track",
        detail:
          "Depart early with your guide along quiet estate tracks as birdsong wakes across the Ella valley.",
      },
      {
        phase: "02 · Sunrise",
        title: "Eucalyptus Switchbacks to Ella Rock",
        detail:
          "Ascend the final shaded ridge just as first light breaks gold over the southern plains below Ella Gap.",
      },
      {
        phase: "03 · Cascade",
        title: "Upper Waterfall Detour & Tea Break",
        detail:
          "Descend via a quieter forest spur to a misty highland cascade for hot tea and fresh breakfast.",
      },
      {
        phase: "04 · Return",
        title: "Trailhead Transfer to Your Stay",
        detail:
          "Meet your TrueWay driver at the lower road by mid-morning, leaving the afternoon free for Nine Arch Bridge or rest.",
      },
    ],
  },
];

export const ADVENTURE_SEASON_MATRIX: SeasonRegionRow[] = [
  {
    id: "kitulgala",
    region: "Kitulgala · Kelani River",
    terrain: "White-water rafting & stream canyoning",
    bestWindow: "Year-round (peak flow May – Nov)",
    months: [2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2],
    note: "Dam-regulated releases keep Grade II–III rapids runnable almost every week of the year.",
  },
  {
    id: "ella",
    region: "Ella Highlands",
    terrain: "Sunrise ridge hikes & waterfall trails",
    bestWindow: "Jan – May · Jul – Sep",
    months: [2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 1, 1],
    note: "Crisp dry sunrises Jan–Apr; lush full-volume cascades right after short afternoon showers.",
  },
  {
    id: "knuckles",
    region: "Knuckles Mountain Range",
    terrain: "High-altitude cloud-forest ridge treks",
    bestWindow: "Feb – Apr · Jun – Sep",
    months: [1, 2, 2, 2, 1, 2, 2, 2, 2, 0, 0, 1],
    note: "Clear escarpment visibility Feb–Sep; October–November northeast rains make ridges slick.",
  },
  {
    id: "ramboda",
    region: "Ramboda & Central Falls",
    terrain: "Cascade treks & tea-country canyons",
    bestWindow: "Dec – Apr · Jul – Sep",
    months: [2, 2, 2, 2, 1, 1, 2, 2, 2, 1, 1, 2],
    note: "Ideal stopover between Kandy and Nuwara Eliya with misty morning light and cool air.",
  },
];

export const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;
