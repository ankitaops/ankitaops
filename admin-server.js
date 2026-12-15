const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5001;
const DB_PATH = path.join(__dirname, 'backend', 'data', 'db.json');
const ADMIN_DIR = path.join(__dirname, 'admin');

app.use(cors());
app.use(express.json());
app.use(express.static(ADMIN_DIR));

function readDB() {
    try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); }
    catch { return { products: [], cart: [], users: [], orders: [], messages: [] }; }
}

function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// Products
app.get('/api/products', (req, res) => res.json(readDB().products || []));

app.post('/api/products', (req, res) => {
    const { name, price, image, category, description } = req.body || {};
    if (!name || !price || !category) return res.status(400).json({ message: 'Required fields missing' });
    const db = readDB();
    const product = {
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4),
        name,
        price: Number(price),
        category,
        tag: 'NEW',
        rating: 4.5,
        reviewsCount: 1,
        image: image || 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
        description: description || `Fresh ${name} crafted for everyday wellness.`
    };
    db.products.push(product);
    writeDB(db);
    res.status(201).json(product);
});

app.put('/api/products/:id', (req, res) => {
    const db = readDB();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    db.products[idx] = { ...db.products[idx], ...req.body, price: Number(req.body.price) };
    writeDB(db);
    res.json(db.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
    const db = readDB();
    db.products = db.products.filter((p) => p.id !== req.params.id);
    writeDB(db);
    res.json({ ok: true });
});

// Contact Messages
app.get('/api/contact', (req, res) => res.json(readDB().messages || []));

app.put('/api/contact/:id', (req, res) => {
    const db = readDB();
    const msg = (db.messages || []).find((m) => m.id === req.params.id);
    if (msg) { msg.read = true; writeDB(db); }
    res.json({ ok: true });
});

app.delete('/api/contact/:id', (req, res) => {
    const db = readDB();
    db.messages = (db.messages || []).filter((m) => m.id !== req.params.id);
    writeDB(db);
    res.json({ ok: true });
});

// Orders
app.get('/api/orders', (req, res) => res.json(readDB().orders || []));

app.listen(PORT, () => {
    console.log(`TeaLeaf Admin Panel running at http://localhost:${PORT}`);
});
