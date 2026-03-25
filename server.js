require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(express.static('public'));

let orders = {};

// CREATE ORDER
app.post('/api/order', (req, res) => {
  const { username, email, paket } = req.body;
  const id = Date.now();

  const qris = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PAY-" + id;

  orders[id] = {
    username,
    email,
    paket,
    paid: false
  };

  res.json({ id, qris });
});

// CEK STATUS
app.get('/api/check/:id', async (req, res) => {
  const order = orders[req.params.id];
  if (!order) return res.json({ status: 'NOT_FOUND' });

  order.paid = true;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const password = Math.random().toString(36).slice(-8);

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: order.email,
    subject: 'Akun Panel Kamu',
    text: `
Panel: ${process.env.PTERO_URL}
Username: ${order.username}
Password: ${password}
    `
  });

  res.json({ status: 'PAID' });
});

app.listen(3000, () => console.log('Server jalan di 3000'));
