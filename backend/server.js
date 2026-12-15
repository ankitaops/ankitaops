const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

function readDB() {
    try {
        return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    } catch {
        return { products: [], cart: [], users: [], orders: [] };
    }
}

function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// --- PRODUCTS API ---
app.get('/api/products', (req, res) => {
    const db = readDB();
    let list = [...db.products];
    const { category, sort, minRating } = req.query;

    if (category && category !== 'All') {
        list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (minRating) {
        list = list.filter((p) => (p.rating || 0) >= Number(minRating));
    }
    if (sort === 'low') {
        list.sort((a, b) => a.price - b.price);
    } else if (sort === 'high') {
        list.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    res.json(list);
});

app.post('/api/products', (req, res) => {
    const { name, price, image, category, description, tag } = req.body || {};
    if (!name || !price || !category) {
        return res.status(400).json({ message: 'Name, price, and category are required' });
    }
    const db = readDB();
    const newProduct = {
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4),
        name,
        price: Number(price),
        category,
        tag: tag || 'NEW',
        rating: 4.5,
        reviewsCount: 1,
        image: image || 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
        description: description || `Fresh ${name} crafted for everyday wellness.`
    };
    db.products.push(newProduct);
    writeDB(db);
    res.status(201).json(newProduct);
});

// --- SEARCH API ---
app.get('/api/search', (req, res) => {
    const q = (req.query.q || '').trim().toLowerCase();
    const db = readDB();
    const results = !q
        ? db.products
        : db.products.filter(
              (p) =>
                  p.name.toLowerCase().includes(q) ||
                  p.category.toLowerCase().includes(q) ||
                  (p.description || '').toLowerCase().includes(q)
          );
    res.json(results);
});

// --- CART API ---
app.get('/api/cart', (req, res) => {
    const db = readDB();
    res.json(db.cart);
});

app.post('/api/cart', (req, res) => {
    const { id, name, price, image, quantity = 1 } = req.body || {};
    if (!name) return res.status(400).json({ message: 'Product name required' });

    const db = readDB();
    const existing = db.cart.find((item) => item.name === name);
    if (existing) {
        existing.quantity += Number(quantity);
    } else {
        db.cart.push({
            id: id || name.toLowerCase().replace(/\s+/g, '-'),
            name,
            price: Number(price) || 0,
            image,
            quantity: Number(quantity) || 1
        });
    }
    writeDB(db);
    res.json(db.cart);
});

app.put('/api/cart/:id', (req, res) => {
    const db = readDB();
    const item = db.cart.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const qty = Number(req.body.quantity);
    if (qty <= 0) {
        db.cart = db.cart.filter((i) => i.id !== req.params.id);
    } else {
        item.quantity = qty;
    }
    writeDB(db);
    res.json(db.cart);
});

app.delete('/api/cart/:id', (req, res) => {
    const db = readDB();
    db.cart = db.cart.filter((i) => i.id !== req.params.id);
    writeDB(db);
    res.json(db.cart);
});

app.delete('/api/cart', (req, res) => {
    const db = readDB();
    db.cart = [];
    writeDB(db);
    res.json([]);
});

// --- LOGIN / SIGNUP & PROFILE API ---
app.post('/api/login', (req, res) => {
    const { name, email, password, address } = req.body || {};
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    const db = readDB();
    let user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
        user = {
            name: name || email.split('@')[0],
            email,
            password,
            address: address || ''
        };
        db.users.push(user);
        writeDB(db);
    }
    res.json({ name: user.name, email: user.email, address: user.address || '' });
});

app.put('/api/profile', (req, res) => {
    const { email, name, address } = req.body || {};
    if (!email) return res.status(400).json({ message: 'Email required' });
    const db = readDB();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
        if (name) user.name = name;
        if (address !== undefined) user.address = address;
        writeDB(db);
        return res.json({ name: user.name, email: user.email, address: user.address });
    }
    res.json({ name, email, address });
});

// --- ORDERS API ---
app.get('/api/orders', (req, res) => {
    const db = readDB();
    res.json(db.orders);
});

// --- CONTACT API ---
app.post('/api/contact', (req, res) => {
    const { name, email, phone, message } = req.body || {};
    if (!name || !email || !message) return res.status(400).json({ message: 'Name, email, and message are required' });
    const db = readDB();
    db.messages = db.messages || [];
    const msg = {
        id: 'MSG-' + Date.now().toString().slice(-6),
        name,
        email,
        phone: phone || '',
        message,
        read: false,
        createdAt: new Date().toISOString()
    };
    db.messages.unshift(msg);
    writeDB(db);
    res.status(201).json(msg);
});

app.post('/api/orders', (req, res) => {
    const { customerName, phone, address, items, total } = req.body || {};
    if (!customerName || !phone || !address || !items || !items.length) {
        return res.status(400).json({ message: 'Order details and items are required' });
    }
    const db = readDB();
    const order = {
        orderId: 'TL-' + Math.floor(100000 + Math.random() * 900000),
        customerName,
        phone,
        address,
        items,
        total: Number(total),
        status: 'Placed',
        createdAt: new Date().toISOString()
    };
    db.orders.unshift(order);
    db.cart = [];
    writeDB(db);
    res.status(201).json(order);
});

app.listen(PORT, () => {
    console.log(`TeaLeaf Full-Stack Server running at http://localhost:${PORT}`);
});
