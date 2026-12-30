
import express from "express";

const app = express();
const reservations = [];

app.use(express.json());

// Health check
app.get("/health", (req, res) => {
res.json({ status: "ok" });
});

function isCurrentWeek(date, now = new Date()) {
const localDate = new Intl.DateTimeFormat("sv-SE", {
timeZone: "America/New_York",
year: "numeric",
month: "2-digit",
day: "2-digit"
}).format(now);

const today = new Date(localDate + "T00:00:00Z");
const requested = new Date(date + "T00:00:00Z");

const sunday = new Date(today);
sunday.setUTCDate(
today.getUTCDate() + (7 - today.getUTCDay()) % 7
);

return !Number.isNaN(requested.getTime()) &&
requested.toISOString().slice(0, 10) === date &&
requested >= today &&
requested <= sunday;
}

// Receive reservation inquiries
app.post("/reservation-requests", (req, res) => {
if (!process.env.RESERVATION_TOKEN ||
req.get("Authorization") !==
`Bearer ${process.env.RESERVATION_TOKEN}`) {
return res.status(401).json({
error: "Unauthorized"
});
}
const { name, phone, date, time, partySize } = req.body ?? {};
if (![name, phone, date, time].every(
value => typeof value === "string" && value.trim()
) || !Number.isInteger(partySize) || partySize < 1) {
return res.status(400).json({
error: "Invalid or missing details"
});
}
if (!isCurrentWeek(date)) {
return res.status(400).json({
    error: "Reservation requests are accepted only for today through Sunday."
});
}
reservations.push({ name, phone, date, time, partySize });

res.status(201).json({
status: "received",
message: "Test inquiry received; reservation not confirmed."
});
});

// Start server
app.listen(3000, "127.0.0.1", () => {
console.log("Server running on http://localhost:3000");
});
