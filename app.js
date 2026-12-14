const express = require("express");
const { MongoClient } = require("mongodb");
const path = require("path");
const os = require("os");

const app = express();
const PORT = 3000;
const VERSION = "v2";

app.use(express.static(path.join(__dirname, "public")));

const votes = { cats: 0, dogs: 0 };
let collection;

app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    version: VERSION
  });
});

app.get("/", async (req, res) => {
  const data = collection
    ? (await collection.findOne({ _id: "votes" })) || votes
    : votes;

  const total = data.cats + data.dogs;

  const catPercent = total
    ? Math.round((data.cats / total) * 100)
    : 0;

  const dogPercent = total ? 100 - catPercent : 0;

  const leader =
    data.cats === data.dogs
      ? "It's a tie! Every vote counts."
      : data.cats > data.dogs
      ? "Team Cats is currently leading!"
      : "Team Dogs is currently leading!";

  const environment = process.env.APP_ENV || "local";

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
      <title>PawPoll | Cats vs Dogs</title>
      <link rel="stylesheet" href="/style.css">
    </head>

    <body>
      <nav class="navbar">
        <a class="logo" href="/">
          🐾 PawPoll<span>.</span>
        </a>

        <div class="live-badge">
          <span class="status-dot"></span>
          Voting is live
        </div>
      </nav>

      <main class="container">

        <header class="hero">
          <span class="eyebrow">
            THE ULTIMATE PET SHOWDOWN
          </span>

          <h1>Cats vs Dogs – Updated Version</h1>
          <h2>Pick your <em>side.</em></h2>

          <p>
            Two adorable contenders. One ultimate champion.
            <br>
            Cast your vote and settle the debate.
          </p>
        </header>

        <section class="voting-grid">

          <article class="pet-card cat-card">
            <div class="image-container">
              <img src="/images/cat.jpg" alt="Orange cat">
              <span class="team-label">TEAM 01</span>
            </div>

            <div class="card-content">
              <span class="category">THE FELINES</span>
              <h2>Team Cats</h2>
              <p>Independent. Elegant. Curious.</p>

              <div class="vote-count">
                ${data.cats}
                <span>votes</span>
              </div>

              <form method="POST" action="/vote/cats">
                <button class="vote-button cat-button">
                  🐱 Vote for Cats
                  <span>→</span>
                </button>
              </form>
            </div>
          </article>

          <article class="pet-card dog-card">
            <div class="image-container">
              <img src="/images/dog.jpg" alt="Golden retriever">
              <span class="team-label">TEAM 02</span>
            </div>

            <div class="card-content">
              <span class="category">THE CANINES</span>
              <h2>Team Dogs</h2>
              <p>Loyal. Playful. Loving.</p>

              <div class="vote-count">
                ${data.dogs}
                <span>votes</span>
              </div>

              <form method="POST" action="/vote/dogs">
                <button class="vote-button dog-button">
                  🐶 Vote for Dogs
                  <span>→</span>
                </button>
              </form>
            </div>
          </article>

        </section>

        <section class="results">

          <div class="results-header">
            <div>
              <span class="category">THE SCOREBOARD</span>
              <h2>Live voting results</h2>
            </div>

            <div class="total-votes">
              <strong>${total}</strong>
              <span>Total votes</span>
            </div>
          </div>

          <div class="percentage-labels">
            <span class="cat-text">
              Cats ${catPercent}%
            </span>
            <span class="dog-text">
              Dogs ${dogPercent}%
            </span>
          </div>

          <div class="progress-bar">
            <div class="cat-progress"
              style="width: ${catPercent}%">
            </div>

            <div class="dog-progress"
              style="width: ${dogPercent}%">
            </div>
          </div>

          <p class="leader">🏆 ${leader}</p>

        </section>

        <section class="deployment-info">

          <div class="info-item">
            <span>APPLICATION VERSION</span>
            <strong>${VERSION}</strong>
          </div>

          <div class="info-item">
            <span>ENVIRONMENT</span>
            <strong>${environment}</strong>
          </div>

          <div class="info-item">
            <span>SYSTEM STATUS</span>
            <strong class="healthy">● Healthy</strong>
          </div>

          <div class="info-item">
            <span>INSTANCE / HOSTNAME</span>
            <strong class="hostname">
              ${os.hostname()}
            </strong>
          </div>

        </section>

      </main>

      <footer>
        <p>Made for pet lovers. Built with DevOps.</p>

        <div class="tech-stack">
          <span>Node.js</span>
          <span>Docker</span>
          <span>Kubernetes</span>
          <span>MongoDB</span>
        </div>

        <p class="copyright">
          PawPoll © 2026 · Cats vs Dogs
        </p>
      </footer>
    </body>
    </html>
  `);
});

app.post("/vote/:animal", async (req, res) => {
  const animal = req.params.animal;

  if (!["cats", "dogs"].includes(animal)) {
    return res.sendStatus(400);
  }

  if (collection) {
    await collection.updateOne(
      { _id: "votes" },
      { $inc: { [animal]: 1 } },
      { upsert: true }
    );
  } else {
    votes[animal]++;
  }

  res.redirect("/");
});

async function start() {
  if (process.env.MONGO_URL) {
    const client = new MongoClient(process.env.MONGO_URL);

    await client.connect();

    collection = client.db("voting").collection("votes");

    await collection.updateOne(
      { _id: "votes" },
      { $setOnInsert: { cats: 0, dogs: 0 } },
      { upsert: true }
    );

    console.log("Connected to MongoDB");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PawPoll running on port ${PORT}`);
  });
}

if (require.main === module) {
  start().catch(console.error);
}

module.exports = app;