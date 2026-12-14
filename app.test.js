const { test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./app");

test("Health endpoint returns healthy status", async () => {
  const server = app.listen(0);

  try {
    const port = server.address().port;

    const response = await fetch(
      `http://localhost:${port}/health`
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.status, "healthy");
  } finally {
    server.close();
  }
});

test("Homepage displays Cats vs Dogs", async () => {
  const server = app.listen(0);

  try {
    const port = server.address().port;

    const response = await fetch(
      `http://localhost:${port}`
    );

    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(html.includes("Cats vs Dogs"));
  } finally {
    server.close();
  }
});