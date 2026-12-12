import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EMPTY_SURVEY_FILTERS,
  filterVendorSurveys,
  normalizeSurveyCountry,
} from "../src/lib/vendor/survey-filters";
import type { VendorPortalAllocation } from "../src/types/vendor-allocation";
const items = [
  {
    id: "1",
    surveyName: "Health Study",
    surveyCode: "S-230",
    allocationCode: "ALLOC-1",
    status: "active",
    vendorResponseStatus: "pending",
    targetCountries: ["United Kingdom"],
    targetIndustries: ["Health", "Technology"],
    targetProfessions: ["Engineer"],
    targetCompanySizes: ["100+"],
    targetLanguages: ["English"],
  },
  {
    id: "2",
    surveyName: "Consumer [2026]",
    surveyCode: "S-30",
    allocationCode: "ALLOC-2",
    status: "paused",
    vendorResponseStatus: "accepted",
    targetCountries: ["US"],
    targetIndustries: [],
    targetProfessions: [],
    targetLanguages: [],
  },
  {
    id: "3",
    surveyName: "Worldwide Study",
    surveyCode: "S-90",
    allocationCode: "ALLOC-3",
    status: "closed",
    vendorResponseStatus: "rejected",
    targetCountries: [],
  },
] as VendorPortalAllocation[];
const filter = (values: Partial<typeof EMPTY_SURVEY_FILTERS>) =>
  filterVendorSurveys(items, { ...EMPTY_SURVEY_FILTERS, ...values }).map((item) => item.id);

test("search handles title, codes, countries, multiple words and literal punctuation", () => {
  assert.deepEqual(filter({ title: "health s-230" }), ["1"]);
  assert.deepEqual(filter({ title: "ALLOC-2" }), ["2"]);
  assert.deepEqual(filter({ title: "united kingdom" }), ["1"]);
  assert.deepEqual(filter({ title: "[2026]" }), ["2"]);
  assert.deepEqual(filter({ title: "unknown" }), []);
});
test("all dropdowns combine and resetting restores the full catalog", () => {
  assert.deepEqual(
    filter({
      country: "UK",
      category: "Technology",
      status: "active",
      isAccepted: "pending",
      title: "engineer",
    }),
    ["1"]
  );
  assert.deepEqual(filter({ category: "B2B" }), ["1"]);
  assert.deepEqual(filter({ status: "paused", isAccepted: "accepted" }), ["2"]);
  assert.deepEqual(filter({ country: "GB", isAccepted: "accepted" }), []);
  assert.deepEqual(filter({}), ["1", "2", "3"]);
});
test("country aliases and global surveys match consistently", () => {
  assert.equal(normalizeSurveyCountry(" united kingdom "), "GB");
  assert.equal(normalizeSurveyCountry("USA"), "US");
  assert.deepEqual(filter({ country: "GLOBAL" }), ["3"]);
  assert.deepEqual(filter({ country: "United States" }), ["2"]);
});
