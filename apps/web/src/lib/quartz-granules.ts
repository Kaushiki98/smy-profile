export type GranuleSize = {
  id: string;
  name: string;
  slug: string;
  sizeLabel: string;
  measure: "Mesh range" | "Millimetre range";
};

export const defaultGranuleSizes: GranuleSize[] = [
  size("4-6 mesh", "4-6-mesh", "Mesh range"),
  size("6-10 mesh", "6-10-mesh", "Mesh range"),
  size("10-20 mesh", "10-20-mesh", "Mesh range"),
  size("20-40 mesh", "20-40-mesh", "Mesh range"),
  size("40-80 mesh", "40-80-mesh", "Mesh range"),
  size("80-120 mesh", "80-120-mesh", "Mesh range"),
  size("4-8 mm", "4-8-mm", "Millimetre range"),
  size("8-16 mm", "8-16-mm", "Millimetre range"),
];

function size(name: string, slug: string, measure: GranuleSize["measure"]): GranuleSize {
  return { id: slug, name, slug, sizeLabel: name, measure };
}
