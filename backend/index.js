const path = require("path");
const dns = require("dns");
const mongoose = require("mongoose");
const { createApp } = require("./app");

async function start() {
  require("dotenv").config({ path: path.join(__dirname, ".env") });
  dns.setServers(["8.8.8.8", "8.8.4.4"]);

  const port = process.env.PORT || 3002;
  const uri = process.env.MONGO_URL;

  if (!uri) {
    console.error("Cannot start the API: set MONGO_URL in backend/.env.");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log("DB connected successfully!");
  } catch (error) {
    // Do not log the connection URI or credentials from database error details.
    console.error(
      "DB connection failed. Check MONGO_URL, database availability, network access, and your MongoDB IP allowlist. The API has not started."
    );
    process.exitCode = 1;
    return;
  }

  const server = createApp().listen(port, () => {
    console.log(`App started on port ${port}`);
  });
  server.on("error", async (error) => {
    console.error(
      error.code === "EADDRINUSE"
        ? `Cannot start the API: port ${port} is already in use.`
        : "Cannot start the API listener. Check the configured PORT."
    );
    await mongoose.disconnect();
    process.exitCode = 1;
  });
  return server;
}

if (require.main === module) {
  start();
}

module.exports = { start };
