const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app     = express();
const PORT    = process.env.PORT || 3000;
const DB_PATH = process.env.DATA_PATH || path.join(__dirname, 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let _id = Date.now();
const uid = () => String(++_id);

// ── Database ────────────────────────────────────────────────────
function readDB() {
  let data;
  if (!fs.existsSync(DB_PATH)) {
    data = initDB(); return data;
  }
  try { data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); }
  catch(e) { data = initDB(); return data; }

  // Migrate old transactions → bills
  if (data.transactions && !data.bills) {
    data.bills = data.transactions.map(t => ({
      id: t.id, date: t.date,
      customerId: t.customerId, customerName: t.customerName,
      items: [{ serviceId: t.serviceId, serviceName: t.serviceName,
                price: t.price, barberId: t.barberId, barberName: t.barberName }],
      total: t.price,
      cashPaid:     t.paymentMethod === 'cash' ? t.price : 0,
      instapayPaid: t.paymentMethod === 'instapay' ? t.price : 0
    }));
    delete data.transactions;
    writeDB(data);
  }
  if (!data.bills)    data.bills    = [];
  if (!data.advances) data.advances = [];
  if (!data.expenses) data.expenses = [];
  return data;
}

function writeDB(data) {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function initDB() {
  const data = {
    ownerPin: "1234",
    adminPin: "admin123",
    barbers: [
      { id:"b1", name:"Ahmed",   commissionPct:15 },
      { id:"b2", name:"Mohamed", commissionPct:20 },
      { id:"b3", name:"Omar",    commissionPct:10 },
      { id:"b4", name:"Khaled",  commissionPct:12 }
    ],
    services: [
      { id:"sv1", name:"Haircut",          price:100 },
      { id:"sv2", name:"Beard Trim",       price:60  },
      { id:"sv3", name:"Haircut + Beard",  price:150 },
      { id:"sv4", name:"Hair Treatment",   price:200 },
      { id:"sv5", name:"Kids Haircut",     price:70  }
    ],
    customers: [],
    bills:     [],
    expenses:  [],
    advances:  []
  };
  writeDB(data);
  return data;
}

// ── Auth ────────────────────────────────────────────────────────
app.post('/api/verify-pin', (req, res) => {
  const db  = readDB();
  const pin = req.body.pin || '';
  if (pin === db.adminPin) return res.json({ ok: true, role: 'admin' });
  if (pin === db.ownerPin) return res.json({ ok: true, role: 'owner' });
  res.json({ ok: false });
});

app.post('/api/set-pin', (req, res) => {
  const db = readDB();
  const { pin, role } = req.body;
  if (!pin || pin.length < 4) return res.status(400).json({ error: 'PIN must be at least 4 chars' });
  if (role === 'admin') db.adminPin = pin;
  else                  db.ownerPin = pin;
  writeDB(db); res.json({ ok: true });
});

// ── Data ────────────────────────────────────────────────────────
app.get('/api/data', (req, res) => res.json(readDB()));

app.post('/api/customers', (req, res) => {
  const db = readDB();
  const { name, phone } = req.body;
  if (!name?.trim() || !phone?.trim())
    return res.status(400).json({ error: 'Name and phone required' });
  if (db.customers.find(c => c.phone === phone.trim()))
    return res.status(409).json({ error: 'Phone already registered' });
  const c = { id: uid(), name: name.trim(), phone: phone.trim() };
  db.customers.push(c); writeDB(db); res.json(c);
});

app.post('/api/bills', (req, res) => {
  const db   = readDB();
  const bill = { ...req.body, id: uid(), date: new Date().toISOString() };
  db.bills.push(bill); writeDB(db); res.json(bill);
});

app.post('/api/expenses', (req, res) => {
  const db = readDB();
  const e  = { ...req.body, id: uid(), date: new Date().toISOString() };
  db.expenses.push(e); writeDB(db); res.json(e);
});

app.post('/api/advances', (req, res) => {
  const db = readDB();
  const a  = { ...req.body, id: uid(), date: new Date().toISOString() };
  if (!db.advances) db.advances = [];
  db.advances.push(a); writeDB(db); res.json(a);
});

// Admin-only ────────────────────────────────────────────────────
app.post('/api/barbers', (req, res) => {
  const db = readDB();
  const b  = { ...req.body, id: uid() };
  db.barbers.push(b); writeDB(db); res.json(b);
});
app.delete('/api/barbers/:id', (req, res) => {
  const db = readDB();
  db.barbers = db.barbers.filter(b => b.id !== req.params.id);
  writeDB(db); res.json({ ok: true });
});
app.post('/api/services', (req, res) => {
  const db = readDB();
  const s  = { ...req.body, id: uid() };
  db.services.push(s); writeDB(db); res.json(s);
});
app.delete('/api/services/:id', (req, res) => {
  const db = readDB();
  db.services = db.services.filter(s => s.id !== req.params.id);
  writeDB(db); res.json({ ok: true });
});

// ── PWA icon ────────────────────────────────────────────────────
app.get('/icon.svg', (req, res) => {
  res.type('image/svg+xml').send(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect width="100" height="100" rx="22" fill="#0d0d0d"/>
      <rect width="100" height="100" rx="22" fill="#d4a84322"/>
      <text y="78" x="10" font-size="74">💈</text>
    </svg>`
  );
});

// ── Pages ────────────────────────────────────────────────────────
app.get('/',        (req, res) => res.redirect('/barber'));
app.get('/barber',  (req, res) => res.sendFile(path.join(__dirname, 'public', 'barber.html')));
app.get('/owner',   (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/admin',   (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

app.listen(PORT, () => {
  console.log('\n  ✂️  BARBER HQ running!\n');
  console.log(`  Barber  →  http://localhost:${PORT}/barber`);
  console.log(`  Owner   →  http://localhost:${PORT}/owner`);
  console.log(`  Admin   →  http://localhost:${PORT}/admin\n`);
  console.log('  PINs: Owner=1234  Admin=admin123\n');
});
