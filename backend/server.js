const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "data", "tickets.json");

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

function readTickets() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    console.error("Could not read ticket data:", error.message);
    return [];
  }
}

function writeTickets(tickets) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(tickets, null, 2));
  fs.renameSync(tempFile, DATA_FILE);
}

function nextTicketId(tickets) {
  const numbers = tickets
    .map((ticket) => Number(String(ticket.id).replace("SF-", "")))
    .filter(Number.isFinite);
  return `SF-${String(Math.max(1000, ...numbers) + 1)}`;
}

app.get("/", (_req, res) => {
  res.json({ message: "Welcome to the SupportFlow API", docs: "/api/health" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SupportFlow API" });
});

app.get("/api/tickets", (req, res) => {
  const { status, priority, search } = req.query;
  let tickets = readTickets();

  if (status && status !== "All") {
    tickets = tickets.filter((ticket) => ticket.status === status);
  }
  if (priority && priority !== "All") {
    tickets = tickets.filter((ticket) => ticket.priority === priority);
  }
  if (search) {
    const query = String(search).toLowerCase();
    tickets = tickets.filter((ticket) =>
      [ticket.id, ticket.customer, ticket.email, ticket.subject, ticket.description]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }

  tickets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(tickets);
});

app.get("/api/tickets/:id", (req, res) => {
  const ticket = readTickets().find((item) => item.id === req.params.id);
  if (!ticket) return res.status(404).json({ message: "Ticket not found" });
  res.json(ticket);
});

app.post("/api/tickets", (req, res) => {
  const { customer, email, subject, description, category, priority } = req.body;
  if (![customer, email, subject, description].every((value) => String(value || "").trim())) {
    return res.status(400).json({ message: "Customer, email, subject, and description are required." });
  }

  const tickets = readTickets();
  const now = new Date().toISOString();
  const ticket = {
    id: nextTicketId(tickets),
    customer: String(customer).trim(),
    email: String(email).trim(),
    subject: String(subject).trim(),
    description: String(description).trim(),
    category: category || "General",
    priority: ["Low", "Medium", "High"].includes(priority) ? priority : "Medium",
    status: "Open",
    createdAt: now,
    updatedAt: now
  };

  tickets.push(ticket);
  writeTickets(tickets);
  res.status(201).json(ticket);
});

app.patch("/api/tickets/:id", (req, res) => {
  const tickets = readTickets();
  const index = tickets.findIndex((item) => item.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Ticket not found" });

  const allowed = ["customer", "email", "subject", "description", "category", "priority", "status"];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (updates.status && !["Open", "In Progress", "Resolved"].includes(updates.status)) {
    return res.status(400).json({ message: "Invalid status." });
  }
  if (updates.priority && !["Low", "Medium", "High"].includes(updates.priority)) {
    return res.status(400).json({ message: "Invalid priority." });
  }

  tickets[index] = { ...tickets[index], ...updates, updatedAt: new Date().toISOString() };
  writeTickets(tickets);
  res.json(tickets[index]);
});

app.delete("/api/tickets/:id", (req, res) => {
  const tickets = readTickets();
  const filtered = tickets.filter((item) => item.id !== req.params.id);
  if (filtered.length === tickets.length) {
    return res.status(404).json({ message: "Ticket not found" });
  }
  writeTickets(filtered);
  res.json({ message: "Ticket deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`SupportFlow API running at http://localhost:${PORT}`);
});
