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
    "Glossy Quartz - Low EC",
    "glossy-quartz",
    "Clear to translucent quartz with a bright, glassy lustre and low electrical conductivity (EC). Asked for by buyers of fused quartz, silicon and other high-purity uses. Chemistry is confirmed on the batch.",
    "Glossy Quartz - Low EC is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.",
    "/media/glossy-quartz.jpg",
    "Glossy Quartz - Low EC",
  ),
  product(
    "Semi Glossy Quartz - Low EC",
    "semi-glossy",
    "Quartz with a softer, semi-glassy lustre and low electrical conductivity (EC). A lower-cost step down from glossy for glass, silicon and ceramic buyers. Chemistry is confirmed on the batch.",
    "Semi Glossy Quartz - Low EC is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.",
    "/media/low-ec-quartz.jpg",
    "Semi Glossy Quartz - Low EC",
  ),
  product(
    "Milky Quartz",
    "milky-quartz",
    "Opaque, milk-white vein quartz in lump form. Commonly used in glass, ceramics, ferrosilicon and refractory work, supplied against an agreed batch specification.",
    "Milky quartz is a common industrial quartz description. Suitability for glass, ceramic or other use depends on the batch report.",
    "/media/low-iron-quartz.jpg",
    "Opaque white milky quartz pieces",
  ),
  product(
    "Granular Quartz Lumps",
    "granular-quartz-lumps",
    "Coarse white quartz lumps with a sugary, granular break. Used for crushing into glass and foundry sand and for engineered stone. Size and chemistry are confirmed on the batch.",
    "Granular Quartz Lumps are offered as a trading category. The photograph shows the lump form. It is not a particle-size or chemical specification.",
    "/media/granular-quartz-lumps.jpg",
    "Granular Quartz Lumps",
  ),
  product(
    "Semi Granular Quartz Lumps",
    "semi-granular-quartz-lumps",
    "Smaller, rounded white quartz lumps with a granular texture, easier to feed into crushers and mills. Size and chemistry are confirmed on the batch.",
    "Semi Granular Quartz Lumps are offered as a trading category. The photograph shows the lump form. It is not a particle-size or chemical specification.",
    "/media/semi-granular-quartz-lumps.jpg",
    "Semi Granular Quartz Lumps",
  ),
  product(
    "M Grade",
    "m-grade",
    "Mixed-tone quartz lumps, white with light cream and pale amber shades. A practical grade for silicon metal, ferroalloy and general industrial use. Chemistry is confirmed on the batch.",
    "M Grade is offered as a trading category. The photograph shows the lump form. It is not a chemical specification.",
    "/media/m-grade-quartz.jpg",
    "M Grade quartz lumps",
  ),
  product(
    "B Grade",
    "b-grade",
    "Rounded quartz cobbles with a natural tan and grey surface, sold in bulk for ferroalloy, aggregate and filler use. Chemistry is confirmed on the batch.",
    "B Grade is offered as a trading category. The photograph shows the lump form. It is not a chemical specification.",
    "/media/b-grade-quartz.jpg",
    "B Grade quartz lumps",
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
