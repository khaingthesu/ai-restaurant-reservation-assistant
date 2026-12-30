
import express from "express";

const app = express();
const reservations = [];

app.use(express.json());

// Health check
app.get("/health", (req, res) => {
res.json({ status: "ok" });
});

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
