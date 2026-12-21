export type StaticProduct = {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  applications: string;
  imageUrl: string;
  imageAlt: string;
  category: { name: string };
  specifications: Array<{ id: string; parameter: string; unit: string | null; notes: string }>;
};

const applications =
  "Enquiries may come from glass, ceramics, foundry, engineered stone, construction materials and other industrial buyers. A grade is confirmed only against the batch being offered.";

const parameters: Array<[string, string]> = [
  ["SiO2", "%"],
  ["Fe2O3", "%"],
  ["Al2O3", "%"],
  ["Electrical conductivity", ""],
  ["Moisture", "%"],
  ["Size", ""],
  ["Mesh", ""],
];

function product(
  name: string,
  slug: string,
  summary: string,
  description: string,
  imageUrl: string,
  imageAlt: string,
): StaticProduct {
  return {
    id: slug,
    name,
    slug,
    summary,
    description,
    applications,
    imageUrl,
    imageAlt,
    category: { name: "Quartz" },
    specifications: parameters.map(([parameter, unit], index) => ({
      id: `${slug}-${index}`,
      parameter,
      unit: unit || null,
      notes: "Value is entered on the batch, not on the catalogue.",
    })),
  };
}

export const supplyForms = [
  { id: "boulders", label: "Boulders", slug: "quartz-boulders" },
  { id: "lumps", label: "Lumps", slug: "raw-quartz-lumps" },
  { id: "granules", label: "Granules", slug: "quartz-granules" },
  { id: "powder", label: "Powder", slug: "quartz-powder" },
] as const;

const catalogueOrder = [
  "glossy-quartz",
  "semi-glossy",
  "milky-quartz",
  "granular-quartz-lumps",
  "semi-granular-quartz-lumps",
  "m-grade",
  "b-grade",
];

export const staticProducts: StaticProduct[] = [
  product(
    "Glossy Quartz",
    "glossy-quartz",
    "High-purity, crystal-clear quartz with a smooth vitreous luster and low electrical conductivity (Low EC). Best suited for solar glass, semiconductors, optical components, and high-end engineered quartz surfaces.",
    "Glossy Quartz is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.",
    "/media/glossy-quartz-v2.jpg",
    "Glossy Quartz",
  ),
  product(
    "Semi-Glossy Quartz",
    "semi-glossy",
    "Translucent quartz offering a balanced mix of high silica content and subtle sheen. Widely used in specialty glass manufacturing, ceramics, glazes, and mid-to-high-tier engineered stone slabs.",
    "Semi-Glossy Quartz is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.",
    "/media/low-ec-quartz.jpg",
    "Semi-Glossy Quartz",
  ),
  product(
    "Milky Quartz",
    "milky-quartz",
    "Dense, opaque white quartz rich in pure silica (SiO₂) with minimal impurities. Perfect for engineered countertops, architectural aggregates, paints, coatings, and decorative landscaping.",
    "Milky Quartz is offered as a trading category. Suitability for a given use depends on the batch report.",
    "/media/low-iron-quartz.jpg",
    "Milky Quartz",
  ),
  product(
    "Granular Quartz",
    "granular-quartz-lumps",
    "Coarsely crystalline, sugary-textured quartz prized for its friability and uniform thermal resistance. Ideal for water filtration beds, silicon metal production, foundry sands, and refractory linings.",
    "Granular Quartz is offered as a trading category. The photograph shows the lump form. It is not a particle-size or chemical specification.",
    "/media/granular-quartz-lumps-v2.jpg",
    "Granular Quartz",
  ),
  product(
    "Semi-Granular Quartz",
    "semi-granular-quartz-lumps",
    "A versatile blend featuring partially crystalline structures with strong mechanical durability. Commonly selected for ceramic tiles, fiberglass, industrial fillers, and chemical-resistant concrete mixes.",
    "Semi-Granular Quartz is offered as a trading category. The photograph shows the lump form. It is not a particle-size or chemical specification.",
    "/media/semi-granular-quartz-lumps.jpg",
    "Semi-Granular Quartz",
  ),
  product(
    "M-Grade Quartz",
    "m-grade",
    "Reliable medium-grade commercial quartz balancing cost-efficiency with solid silica purity. Suited for general construction, glass containers, ceramic bodies, and industrial mineral blends.",
    "M-Grade Quartz is offered as a trading category. The photograph shows the lump form. It is not a chemical specification.",
    "/media/m-grade-quartz-v2.jpg",
    "M-Grade Quartz",
  ),
  product(
    "B-Grade Quartz",
    "b-grade",
    "Economical, bulk-supply industrial quartz designed for high-volume applications where optical clarity is secondary. Ideal for refractories, road base, heavy concrete aggregates, and metallurgical flux.",
    "B-Grade Quartz is offered as a trading category. The photograph shows the lump form. It is not a chemical specification.",
    "/media/b-grade-quartz-v2.jpg",
    "B-Grade Quartz",
  ),
  product(
    "Raw Quartz Lumps",
    "raw-quartz-lumps",
    "Clear and white quartz lumps straight from the mine, before washing or sizing. For buyers who will agree size and chemistry per shipment.",
    "Lump size, moisture and chemistry are confirmed from the material that is actually offered.",
    "/media/quartz-lumps.jpg",
    "Raw quartz lumps in a pile",
  ),
  product(
    "Quartz Boulders",
    "quartz-boulders",
    "Large, solid white quartz boulders for buyers who crush or process the rock themselves, such as ferroalloy and silicon plants.",
    "Boulder size and chemistry are confirmed from the material that is actually offered.",
    "/media/quartz-boulders.jpg",
    "Large white quartz boulder",
  ),
  product(
    "Other Industrial Mineral",
    "other-industrial-minerals",
    "Feldspar, silica sand or another industrial mineral. Tell us the mineral, grade and quantity in the enquiry.",
    "Other industrial minerals are quoted after the requirement is reviewed.",
    "/media/mineral-loading.jpg",
    "Bulk bags of industrial mineral",
  ),
  product(
    "Quartz Powder",
    "quartz-powder",
    "Fine white quartz powder in 100, 200, 300 and 325 mesh for ceramics, paints, rubber, plastics and engineered stone. Chemistry is confirmed on the batch.",
    "Ground white quartz in four mesh grades, from 100 mesh for coarser fillers to 325 mesh for fine ceramic, paint and coating work. Finer mesh gives a smoother surface and a whiter finish, and a higher price per tonne. Micron figures are approximate sieve openings, not guaranteed particle sizes. Chemical values are given only from a batch report.",
    "/media/quartz-powder.jpg",
    "Representative quartz powder",
  ),
  product(
    "Quartz Granules",
    "quartz-granules",
    "Washed and sized white quartz granules, from 4-6 to 80-120 mesh and in 4-8 mm and 8-16 mm. Used in glass, foundry, filtration and engineered stone.",
    "Washed, dried and screened white quartz. The coarser 4-6 and 6-10 mesh sizes and the 4-8 mm and 8-16 mm ranges suit crushing feed and filtration beds. The middle sizes, 10-20 to 40-80 mesh, suit glass, foundry and engineered stone. The 80-120 mesh size is the finest granule we list. These are sizes listed for enquiry, not a particle-size distribution, and chemistry is confirmed on the batch.",
    "/media/quartz-granules.jpg",
    "White quartz granules",
  ),
];

export function catalogueProducts() {
  return catalogueOrder
    .map((slug) => staticProducts.find((item) => item.slug === slug))
    .filter((item): item is StaticProduct => Boolean(item));
}

export function productDetailPath(slug: string) {
  if (slug === "quartz-powder" || slug === "quartz-granules") return `/products/${slug}`;
  return null;
}

export function findStaticProduct(slug: string) {
  return staticProducts.find((item) => item.slug === slug);
}

export function searchStaticProducts(query?: string) {
  const source = catalogueProducts();
  const needle = query?.trim().toLowerCase();
  if (!needle) return source;
  return source.filter(
    (item) => item.name.toLowerCase().includes(needle) || item.summary.toLowerCase().includes(needle),
  );
}
