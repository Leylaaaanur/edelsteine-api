// server.js

const express = require("express");
const cors = require("cors");
const app = express();
const port = 3000;

// JSON-Datei einbinden
const edelsteine = require("./edelsteine.json");
app.use(cors());

// Endpunkt für alle Edelsteine
app.get("/api/edelsteine", (req, res) => {
  res.json(edelsteine);
});

// Endpunkt für einen bestimmten Edelstein nach ID
app.get("/api/edelsteine/:id", (req, res) => {
  const edelsteinId = parseInt(req.params.id);
  const edelstein = edelsteine.find((e) => e.id === edelsteinId);

  if (edelstein) {
    res.json(edelstein);
  } else {
    res.status(404).send("Edelstein nicht gefunden");
  }
});

// Server starten
app.listen(port, () => {
  console.log(`API läuft auf http://localhost:${port}`);
});
