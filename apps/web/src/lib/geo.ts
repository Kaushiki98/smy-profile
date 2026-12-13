import countries from "world-countries";

export const countryOptions = countries
  .map((country) => ({
    code: country.cca2,
    name: country.name.common,
    dial: `${country.idd.root || ""}${country.idd.suffixes?.length === 1 ? country.idd.suffixes[0] : ""}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const indiaStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const incoterms = ["EXW", "FOB", "CFR", "CIF", "DAP"];
export const packagingOptions = ["Bulk", "Jumbo bags", "Standard bags", "Other"];
export const currencies = ["INR", "USD", "AED", "EUR"];
