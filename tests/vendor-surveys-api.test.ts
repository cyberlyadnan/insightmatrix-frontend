import assert from "node:assert/strict";
import { afterEach, test, mock } from "node:test";
import { vendorApiClient } from "../src/services/api/vendor-client";
import { listAllVendorPortalSurveys } from "../src/services/vendor-portal/vendor-surveys-api";

afterEach(() => mock.restoreAll());

test("catalog loads allocations beyond the first 500 and forwards cancellation", async () => {
  const controller = new AbortController();
  const pages: number[] = [];
  mock.method(
    vendorApiClient,
    "get",
    async (
      _url: string,
      config: { params: { page: number; pageSize: number }; signal: AbortSignal }
    ) => {
      assert.equal(config.signal, controller.signal);
      assert.equal(config.params.pageSize, 500);
      const page = config.params.page;
      pages.push(page);
      return {
        data: {
          data: Array.from({ length: page === 1 ? 500 : 30 }, (_, i) => ({
            id: String((page - 1) * 500 + i),
          })),
          meta: { totalPages: 2 },
        },
      };
    }
  );
  const result = await listAllVendorPortalSurveys(controller.signal);
  assert.equal(result.items.length, 530);
  assert.equal(new Set(result.items.map((item) => item.id)).size, 530);
  assert.deepEqual(pages, [1, 2]);
});

test("catalog does not present an incomplete page as a successful full result", async () => {
  mock.method(
    vendorApiClient,
    "get",
    async (_url: string, config: { params: { page: number } }) => {
      if (config.params.page === 2) throw new Error("temporary API failure");
      return { data: { data: [{ id: "first" }], meta: { totalPages: 2 } } };
    }
  );
  await assert.rejects(listAllVendorPortalSurveys(), /temporary API failure/);
});
