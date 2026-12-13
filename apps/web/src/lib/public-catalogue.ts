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

const applications = "Enquiries may come from glass, ceramics, foundry, engineered stone, construction materials and other industrial buyers. A grade is confirmed only against the batch being offered.";

const parameters: Array<[string, string]> = [
  ["SiO2", "%"],
  ["Fe2O3", "%"],
  ["Al2O3", "%"],
  ["Electrical conductivity", ""],
  ["Moisture", "%"],
  ["Size", ""],
  ["Mesh", ""],
];

function product(name: string, slug: string, summary: string, description: string, imageUrl: string, imageAlt: string): StaticProduct {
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

export const staticProducts: StaticProduct[] = [
  product("Glossy Quartz", "glossy-quartz", "A quartz category requested where surface appearance is part of the buyer’s grade discussion.", "Glossy quartz is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.", "/media/glossy-quartz.jpg", "Representative glossy white quartz"),
  product("Milky Quartz", "milky-quartz", "Opaque white quartz supplied against an agreed batch specification.", "Milky quartz is a common industrial quartz description. Suitability for glass, ceramic or other use depends on the batch report.", "/media/milky-quartz.jpg", "Representative milky quartz"),
  product("Low EC Quartz", "low-ec-quartz", "Quartz enquiries where electrical conductivity is a stated requirement.", "Low EC is a buyer requirement, not a standing certificate. Conductivity is recorded per batch when a laboratory result is available.", "/media/glossy-quartz.jpg", "Representative quartz imagery. Conductivity is confirmed by batch report, not by photograph."),
  product("Low Iron Quartz", "low-iron-quartz", "Quartz enquiries where iron content is a stated requirement.", "Iron content is a batch measurement. This catalogue entry does not state a purity or Fe2O3 figure.", "/media/milky-quartz.jpg", "Representative quartz imagery. Iron content is confirmed by batch report, not by photograph."),
  product("Raw Quartz Lumps", "raw-quartz-lumps", "Unprocessed quartz lumps for buyers who will agree size and chemistry per shipment.", "Lump size, moisture and chemistry are confirmed from the material that is actually offered.", "/media/quartz-lumps.jpg", "Representative raw quartz lumps"),
  product("Processed Quartz", "processed-quartz", "Quartz that has been sized or otherwise prepared before dispatch.", "Processing details, mesh and chemistry are agreed for the batch being supplied.", "/media/quartz-lumps.jpg", "Representative quartz material"),
  product("Quartz Powder", "quartz-powder", "Fine quartz material supplied against an agreed mesh and chemistry.", "Mesh and chemical values are batch-specific and are not stated here.", "/media/quartz-powder.jpg", "Representative quartz powder"),
  product("Other Industrial Minerals", "other-industrial-minerals", "A route for industrial mineral enquiries outside the named quartz categories.", "Tell us the mineral, the specification you need and the quantity. Availability is confirmed only after sourcing.", "/media/mineral-loading.jpg", "Representative bulk mineral handling"),
];

export const staticGallery = [
  { id: "lumps", title: "Quartz lumps", caption: "Representative imagery of quartz lumps. Replace with company photographs when they are available.", imageUrl: "/media/quartz-lumps.jpg", altText: "Representative quartz lumps", isRepresentative: true },
  { id: "glossy", title: "Glossy quartz", caption: "Representative imagery. Surface appearance is not a chemical specification.", imageUrl: "/media/glossy-quartz.jpg", altText: "Representative glossy quartz", isRepresentative: true },
  { id: "milky", title: "Milky quartz", caption: "Representative imagery of milky quartz.", imageUrl: "/media/milky-quartz.jpg", altText: "Representative milky quartz", isRepresentative: true },
  { id: "raw", title: "Raw material", caption: "Representative raw mineral. This is not a photograph of a Lakshmi Enterprises stockyard unless replaced by one.", imageUrl: "/media/quartz-lumps.jpg", altText: "Representative raw mineral", isRepresentative: true },
  { id: "loading", title: "Loading", caption: "Representative bulk handling scene, not a company operation.", imageUrl: "/media/mineral-loading.jpg", altText: "Representative bulk mineral handling", isRepresentative: true },
  { id: "packaging", title: "Packaging", caption: "Representative fine material. Packaging is agreed per order.", imageUrl: "/media/quartz-powder.jpg", altText: "Representative quartz powder", isRepresentative: true },
  { id: "hero", title: "Quartz mineral", caption: "Representative white quartz used on the public site.", imageUrl: "/media/hero-quartz.jpg", altText: "White quartz mineral", isRepresentative: true },
];

export function findStaticProduct(slug: string) {
  return staticProducts.find((item) => item.slug === slug);
}

export function searchStaticProducts(query?: string) {
  const needle = query?.trim().toLowerCase();
  if (!needle) return staticProducts;
  return staticProducts.filter((item) => item.name.toLowerCase().includes(needle) || item.summary.toLowerCase().includes(needle));
}
