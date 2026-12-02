window.VERITY = {
  batches: {
    "MV-2611-A07": { type: "isolate", flavour: "Cold Brew Coffee", protein: 90.2, sweet: 0.6, kcal: 112, made: "14 Nov 2026", exp: "13 May 2028", seed: 1, spike: 0.3, tubKg: 1 },
    "MV-2611-C12": { type: "concentrate", flavour: "Belgian Chocolate", protein: 75.4, sweet: 0.8, kcal: 124, made: "09 Nov 2026", exp: "08 May 2028", seed: 2, spike: 0.5, tubKg: 1 },
    "MV-2610-U03": { type: "isolate", flavour: "Unflavoured", protein: 91.1, sweet: 0, kcal: 109, made: "27 Oct 2026", exp: "26 Apr 2028", seed: 3, spike: 0.2, tubKg: 1 }
  },
  groups: [
    { id: "PR", name: "Protein", tests: [
      ["Total protein (Dumas)", "PCT", "min 88 g/100 g"],
      ["Protein by Kjeldahl nitrogen", "KJ", "within 1.5% of Dumas"],
      ["Amino-acid-derived protein", "AA", "within 3% of Kjeldahl"],
      ["Non-protein nitrogen (spike index)", "NPN", "max 5%"]
    ]},
    { id: "CT", name: "Contaminants", tests: [
      ["Lead", "0.03 ppm", "max 0.5 ppm"],
      ["Arsenic", "0.02 ppm", "max 0.2 ppm"],
      ["Cadmium", "0.01 ppm", "max 0.1 ppm"],
      ["Mercury", "< 0.005 ppm", "max 0.05 ppm"]
    ]},
    { id: "MB", name: "Microbiology", tests: [
      ["Total plate count", "< 1,000 cfu/g", "max 10,000"],
      ["Yeast and mould", "< 10 cfu/g", "max 100"],
      ["Salmonella", "Absent / 25 g", "absent"],
      ["E. coli", "Absent / 1 g", "absent"]
    ]},
    { id: "CP", name: "Composition", tests: [
      ["Fat", "0.9 g", "max 2 g"],
      ["Lactose", "0.8 g", "max 3 g"],
      ["Moisture", "3.9 %", "max 5 %"]
    ]},
    { id: "SS", name: "Sports safety", tests: [
      ["Stimulants screen", "None detected", "none"],
      ["Anabolic agents screen", "None detected", "none"],
      ["Diuretics and masking agents", "None detected", "none"]
    ]},
    { id: "MX", name: "Mixability", tests: [
      ["Dissolve time, 300 ml", "11 s", "max 30 s"],
      ["Lumps and settling", "None after 10 min", "none"]
    ]}
  ],
  amino: [
    ["Leucine", 11.4, 10.0, 12.5], ["Isoleucine", 6.3, 5.5, 7.0], ["Valine", 5.8, 5.0, 6.5],
    ["Lysine", 9.3, 8.0, 10.5], ["Threonine", 6.7, 5.8, 7.5], ["Methionine", 2.2, 1.8, 2.8],
    ["Phenylalanine", 3.4, 2.8, 4.0], ["Histidine", 1.8, 1.4, 2.4], ["Tryptophan", 1.8, 1.4, 2.4]
  ],
  brands: [
    { n: "Man Matters", me: true },
    { n: "Optimum Nutrition", t: "Gold Standard", kg: 4650, p: 79 },
    { n: "MuscleBlaze", t: "Biozyme", kg: 3250, p: 76 },
    { n: "Fusion", t: "Whey", kg: 3400, p: 78 },
    { n: "Avvatar", t: "Whey", kg: 2650, p: 80 },
    { n: "TrueBasics", t: "Whey", kg: 2850, p: 75 },
    { n: "GoodBuy", t: "Whey", kg: 2250, p: 70 }
  ],
  mine: { concentrate: { kg: 1899, p: 75, mkt: 2650 }, isolate: { kg: 2999, p: 90, mkt: 3475 } },
  flavours: {
    concentrate: [
      ["Belgian Chocolate", "Dark cocoa, no chalk.", "#5a2d1c", "#a8542f", 0.8, 124],
      ["Cold Brew Coffee", "Smooth, slightly bitter.", "#3b2a20", "#8a6446", 0.7, 123],
      ["Kesar Pista", "Saffron and pistachio.", "#7a6a1d", "#d8b94a", 0.9, 125],
      ["Banana Shake", "Ripe banana, creamy.", "#b8932a", "#f3d96b", 0.8, 124],
      ["Salted Caramel", "Sweet, then a pinch of salt.", "#8a4b1c", "#e09a4a", 1.0, 126],
      ["Strawberry Cream", "Fruit, not candy.", "#a8324a", "#ee7b92", 0.9, 124],
      ["Unflavoured", "No stabilisers. Use in any recipe.", "#3d4a44", "#9db3a8", 0, 118]
    ],
    isolate: [
      ["Cold Brew Coffee", "Lighter, cleaner finish.", "#3b2a20", "#8a6446", 0.6, 112],
      ["Dutch Chocolate", "Deep cocoa, thin body.", "#4a2418", "#97482a", 0.6, 111],
      ["Mango Lassi", "Tangy, cool, easy on the gut.", "#c27a12", "#f7bd45", 0.7, 110],
      ["Vanilla Bean", "Real vanilla flecks.", "#9c8442", "#e8d697", 0.5, 110],
      ["Blueberry Yogurt", "Tart, not syrupy.", "#3a3d7a", "#7e86d6", 0.7, 111],
      ["Unflavoured", "No stabilisers. Use in any recipe.", "#33423b", "#8fb3a4", 0, 109]
    ]
  }
};
