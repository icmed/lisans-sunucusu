const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(cors());

// Şimdilik lisans anahtarımızı ve son kullanma tarihini burada saklayacağız.
// Lisans süresini 1 ay olarak ayarlayalım.
// Bugünün tarihinden bir ay sonrasını hesaplayalım.
const oneMonthFromNow = new Date();
oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

const licenses = {
  // Bu anahtarı test için kullanacağız. Son kullanma tarihi 1 ay sonrası.
  'MED-BROWSER-TRIAL-2025': oneMonthFromNow.toISOString()
};

app.post('/verify-license', (req, res) => {
  const { licenseKey } = req.body;

  if (!licenseKey) {
    return res.status(400).json({ valid: false, message: 'Lisans anahtarı gönderilmedi.' });
  }

  const expirationDate = licenses[licenseKey];

  if (!expirationDate) {
    return res.status(400).json({ valid: false, message: 'Geçersiz lisans anahtarı.' });
  }

  const now = new Date();
  const expiry = new Date(expirationDate);

  if (now > expiry) {
    return res.status(400).json({ valid: false, message: 'Lisans süresi dolmuş.' });
  }

  // Lisans geçerliyse, son kullanma tarihini de geri gönderelim.
  res.status(200).json({ valid: true, message: 'Lisans geçerli.', expires: expirationDate });
});

app.listen(port, () => {
  console.log(`Lisans sunucusu http://localhost:${port} adresinde çalışmaya başladı.`);
});