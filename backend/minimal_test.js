const express = require('express');
const app = express();
const PORT = 5002;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', '*');
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK from minimal server' });
});

app.listen(PORT, () => {
  console.log(`Minimal server running on port ${PORT}`);
});
