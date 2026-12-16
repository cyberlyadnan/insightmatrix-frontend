import { COUNTRY_ISO_BY_NAME, formatCountryName } from "@/constants/country-iso-codes";
import type { VendorPortalAllocation } from "@/types/vendor-allocation";

export type SurveyFilters = {
  country: string;
  category: string;
  status: string;
  title: string;
  isAccepted: string;
};
export const EMPTY_SURVEY_FILTERS: SurveyFilters = {
  country: "",
  category: "",
  status: "",
  title: "",
  isAccepted: "",
};
const normalized = (value: string) => value.trim().toLowerCase();
const countryCodes = new Map(
  Object.entries(COUNTRY_ISO_BY_NAME).map(([name, code]) => [normalized(name), code])
);

export function normalizeSurveyCountry(value: string): string {
  const text = normalized(value);
  if (["global", "worldwide", "all"].includes(text)) return "GLOBAL";
  if (["uk", "united kingdom", "great britain"].includes(text)) return "GB";
  if (["usa", "united states of america"].includes(text)) return "US";
  return countryCodes.get(text) ?? value.trim().toUpperCase();
}

export function surveyCategories(item: VendorPortalAllocation): string[] {
  const categories = [...(item.targetIndustries ?? []), ...(item.targetProfessions ?? [])]
    .map((value) => value.trim())
    .filter(Boolean);
  if (item.targetCompanySizes?.length) categories.push("B2B");
  return categories.length ? [...new Set(categories)] : ["General"];
}

export function surveyCountries(item: VendorPortalAllocation): string[] {
  const countries = (item.targetCountries ?? []).map(normalizeSurveyCountry).filter(Boolean);
  return countries.length ? [...new Set(countries)] : ["GLOBAL"];
}

export function resolveVendorSurveyStatusBucket(
  item: VendorPortalAllocation
): "active" | "inactive" | "completed" {
  if (item.status === "completed") return "completed";
  if (
    item.status === "paused" ||
    item.status === "closed" ||
    (item.status === "active" && Boolean(item.surveyStatus) && item.surveyStatus !== "active")
  ) {
    return "inactive";
  }
  return "active";
}

export function filterVendorSurveys(items: VendorPortalAllocation[], filters: SurveyFilters) {
  const country = normalizeSurveyCountry(filters.country);
  const terms = normalized(filters.title).split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    if (filters.status === "active" && resolveVendorSurveyStatusBucket(item) !== "active") {
      return false;
    } else if (
      filters.status === "inactive" &&
      resolveVendorSurveyStatusBucket(item) !== "inactive"
    ) {
      return false;
    } else if (
      filters.status &&
      filters.status !== "active" &&
      filters.status !== "inactive" &&
      item.status !== filters.status
    ) {
      return false;
    }
    if (filters.isAccepted && (item.vendorResponseStatus || "pending") !== filters.isAccepted)
      return false;
    const countries = surveyCountries(item);
    if (country && !countries.includes(country)) return false;
    const categories = surveyCategories(item);
    if (
      filters.category &&
      !categories.some((category) => normalized(category) === normalized(filters.category))
    )
      return false;
    const searchable = [
      item.surveyName,
      item.surveyCode,
      item.allocationCode,
      ...categories,
      ...(item.targetLanguages ?? []),
      ...countries.flatMap((code) => [code, formatCountryName(code)]),
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
