export type PowderGrade = {
  id: string;
  name: string;
  slug: string;
  meshLabel: string;
  micronApprox: string | number | null;
  fineness: string;
  sieveStandard?: string | null;
  packaging?: string | null;
  minimumOrderMt?: string | number | null;
  availableStockMt?: string | number | null;
  availability: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
};

export type PowderDocument = { id: string; fileName: string; category: string };
export type PowderResult = {
  parameter: string;
  value: string;
  unit?: string | null;
  method?: string | null;
  batchCode: string;
};

export const powderPackaging = ["25 kg bags", "50 kg bags", "Jumbo bags", "Bulk"];

export const chemicalParameters = ["SiO2", "Fe2O3", "Al2O3", "TiO2", "LOI"];
export const physicalParameters = ["Moisture", "Whiteness", "Mesh", "Micron", "D50", "D97"];

export const powderApplications = [
  {
    title: "Ceramics",
    image: "/media/milky-quartz.jpg",
    alt: "Representative milky quartz",
    text: "Body and glaze manufacturers enquire where mesh and iron limits matter.",
  },
  {
    title: "Glass manufacturing",
    image: "/media/glossy-quartz-v2.jpg",
    alt: "Representative glossy quartz",
    text: "Container, flat and specialty glass makers enquire for silica-bearing feedstock.",
  },
  {
    title: "Paints and coatings",
    image: "/media/quartz-powder.jpg",
    alt: "Representative quartz powder",
    text: "Coatings manufacturers enquire for a fine silica filler against an agreed mesh.",
  },
  {
    title: "Foundry",
    image: "/media/quartz-lumps.jpg",
    alt: "Representative quartz lumps",
    text: "Foundries enquire for sized silica material against an agreed specification.",
  },
  {
    title: "Plastics and rubber",
    image: "/media/quartz-powder.jpg",
    alt: "Representative quartz powder",
    text: "Compounders enquire for a fine mineral filler. Suitability is confirmed on the batch.",
  },
  {
    title: "Construction materials",
    image: "/media/mineral-loading.jpg",
    alt: "Representative bulk mineral handling",
    text: "Construction-material producers can submit a mesh and chemistry requirement for review.",
  },
];

export const defaultPowderGrades: PowderGrade[] = [
  grade("100 Mesh", "100-mesh", 150, "Coarse powder"),
  grade("200 Mesh", "200-mesh", 75, "Medium powder"),
  grade("300 Mesh", "300-mesh", 50, "Fine powder"),
  grade("325 Mesh", "325-mesh", 45, "Extra-fine powder"),
];

function grade(name: string, slug: string, micron: number, fineness: string): PowderGrade {
  return {
    id: slug,
    name,
    slug,
    meshLabel: name,
    micronApprox: micron,
    fineness,
    sieveStandard: null,
    packaging: powderPackaging.join(", "),
    minimumOrderMt: null,
    availableStockMt: null,
    availability: "ON_REQUEST",
    imageUrl: "/media/quartz-powder.jpg",
    imageAlt: "Representative quartz powder",
  };
}

export function availabilityLabel(gradeItem: PowderGrade) {
  if (gradeItem.availability === "UNAVAILABLE") return "This grade is not currently offered.";
  if (
    gradeItem.availableStockMt !== null &&
    gradeItem.availableStockMt !== undefined &&
    gradeItem.availableStockMt !== ""
  ) {
    return `${gradeItem.availableStockMt} MT recorded by the trading desk.`;
  }
  if (gradeItem.availability === "AVAILABLE") return "Marked available. The quotation confirms the current quantity.";
  return "Availability is confirmed with the quotation.";
}

export function orderLabel(gradeItem: PowderGrade) {
  if (gradeItem.minimumOrderMt === null || gradeItem.minimumOrderMt === undefined || gradeItem.minimumOrderMt === "") {
    return "Confirmed on the quotation.";
  }
  return `${gradeItem.minimumOrderMt} MT`;
}
