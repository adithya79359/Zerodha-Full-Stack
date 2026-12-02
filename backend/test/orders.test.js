const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const { createApp } = require("../app");

const validOrder = { name: "INFY", qty: 2, price: 1500.25, mode: "BUY" };

async function fixture(t, { failSave = false, failRead = false, models = {} } = {}) {
  const records = [];
  let writes = 0;
  class OrdersModel {
    constructor(data) {
      Object.assign(this, data);
    }

    async save() {
      writes += 1;
      if (failSave) throw new Error("Private database connection details");
      const saved = { ...this, _id: String(records.length + 1) };
      records.push(saved);
      return saved;
    }

    static find(query) {
      assert.deepEqual(query, {});
      return {
        async sort(sortOrder) {
          assert.deepEqual(sortOrder, { _id: -1 });
          if (failRead) throw new Error("Private database connection details");
          return [...records].reverse();
        },
      };
    }
  }

  const app = createApp({
    OrdersModel,
    HoldingsModel: { find: async () => [] },
    PositionsModel: { find: async () => [] },
    ...models,
  });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));

  const url = `http://127.0.0.1:${server.address().port}`;
  return {
    records,
    writes: () => writes,
    get: (route = "/allOrders") => fetch(`${url}${route}`),
    post: (body) => fetch(`${url}/newOrder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    rawPost: (body) => fetch(`${url}/newOrder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    }),
  };
}

for (const mode of ["BUY", "SELL"]) {
  test(`saves a ${mode} order and returns the persisted record`, async (t) => {
    const api = await fixture(t);
    const response = await api.post({ ...validOrder, mode, name: " INFY ", extra: "ignored" });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { ...validOrder, mode, _id: "1" });
    assert.equal(api.writes(), 1);
  });
}

test("rejects invalid orders without writing to the database", async (t) => {
  const api = await fixture(t);
  const invalidFields = [
    { name: " " }, { name: 123 }, { name: null },
    { qty: 0 }, { qty: -1 }, { qty: 1.5 }, { qty: "2" },
    { qty: Number.MAX_SAFE_INTEGER + 1 },
    { price: 0 }, { price: -1 }, { price: "1500" }, { price: null },
    { mode: "HOLD" }, { mode: "buy" },
  ];
  for (const fields of invalidFields) {
    const response = await api.post({ ...validOrder, ...fields });
    assert.equal(response.status, 400, JSON.stringify(fields));
    assert.equal(typeof (await response.json()).error, "string");
  }
  const missingFields = await api.post({});
  assert.equal(missingFields.status, 400);
  assert.equal(api.writes(), 0);
});

test("rejects malformed JSON and non-finite prices with a readable error", async (t) => {
  const api = await fixture(t);
  const malformed = await api.rawPost('{"name":');
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { error: "Request body must be valid JSON." });
  const infinite = await api.rawPost('{"name":"INFY","qty":2,"price":1e400,"mode":"BUY"}');
  assert.equal(infinite.status, 400);
  assert.match((await infinite.json()).error, /Price/);
  assert.equal(api.writes(), 0);
});

test("returns an empty list, then saved BUY and SELL orders newest first", async (t) => {
  const api = await fixture(t);
  const empty = await api.get();
  assert.equal(empty.status, 200);
  assert.deepEqual(await empty.json(), []);
  await api.post(validOrder);
  await api.post({ ...validOrder, mode: "SELL" });
  const response = await api.get();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [
    { ...validOrder, mode: "SELL", _id: "2" },
    { ...validOrder, _id: "1" },
  ]);
});

test("reports save failures without returning success or database details", async (t) => {
  const api = await fixture(t, { failSave: true });
  const response = await api.post(validOrder);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Failed to save order. Please try again." });
  assert.deepEqual(api.records, []);
});

test("reports order read failures as JSON", async (t) => {
  const api = await fixture(t, { failRead: true });
  const response = await api.get();
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Failed to fetch orders. Please try again." });
});

for (const [route, modelName, label] of [
  ["/allHoldings", "HoldingsModel", "holdings"],
  ["/allPositions", "PositionsModel", "positions"],
]) {
  test(`preserves the ${label} response from the database`, async (t) => {
    const records = [{ name: "TEST", qty: 3, price: 120.5 }];
    const api = await fixture(t, {
      models: {
        [modelName]: {
          find: async (query) => {
            assert.deepEqual(query, {});
            return records;
          },
        },
      },
    });
    const response = await api.get(route);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), records);
    assert.equal(api.writes(), 0);
  });

  test(`reports ${label} read failures without exposing database details`, async (t) => {
    const api = await fixture(t, {
      models: {
        [modelName]: {
          find: async () => { throw new Error("Private database connection details"); },
        },
      },
    });
    const response = await api.get(route);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: `Failed to fetch ${label}.` });
    assert.equal(api.writes(), 0);
  });
}
