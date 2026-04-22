const express = require("express");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync("./chinook.db");
const app = express();
app.use(express.json());

// Test route: list all tables in the database
app.get('/tables', (req, res) => {
    const stmt = db.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    );
    res.json(stmt.all());
});

app.get('/artists', (req, res) => {
    const stmt = db.prepare(
        "SELECT * FROM Artist"
    );
    res.json(stmt.all());
});

app.get('/artists/:id/albums', (req, res) => {
    const stmt = db.prepare(
        "SELECT * FROM Album where artistId  = ?"
    );
    res.json(stmt.all(req.params.id));
});

app.get('/tracks/long', (req, res) => {
    const stmt = db.prepare(
        "Select Track.name, Album.title, Track.Milliseconds FROM Track JOIN Album ON Track.AlbumId = Album.AlbumId WHERE Track.Milliseconds > 300000"
    );
    res.json(stmt.all());
});

app.get('/genres/:id/stats', (req, res) => {
    const stmt = db.prepare(
        "SELECT Genre.Name, COUNT(Track.TrackId), AVG(Track.Milliseconds) / 1000.0 AS avgTrackLength FROM Track JOIN Genre ON Track.GenreId = Genre.GenreId WHERE Genre.GenreId = ?"
    );
    res.json(stmt.get(req.params.id));
});

app.post('/playlists', (req, res) => {
    const { name } = req.body;
        if (!name) {
        return res.status(400).json({ error: "name is required" });
    }

    const stmt = db.prepare("INSERT INTO Playlist (Name) VALUES (?)");
    const result = stmt.run(req.body.name);
    res.status(201).json({
        id: Number(result.lastInsertRowid),
        name: name,
    });
});

app.delete('/playlists/:id', (req, res) => {
    const stmt = db.prepare("DELETE FROM Playlist WHERE PlaylistId = ?");
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
        res.json({ message: "Playlist not found" });
    } else {
        res.json({ message: "Playlist deleted successfully" });
    }
});

app.get('/invoices/top-customers', (req, res) => {
    const stmt = db.prepare(
        "SELECT Customer.CustomerId, SUM(Invoice.Total) AS Total FROM Customer JOIN Invoice ON Customer.customerId = Invoice.CustomerId GROUP BY Customer.CustomerId ORDER BY Total DESC LIMIT 5"
    );
    res.json(stmt.all());
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});