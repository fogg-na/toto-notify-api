const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/notify', async (req, res) => {
  const { orderId, message } = req.body || {};
  if ([orderId, message].some((value) => value === undefined || value === null || value === '')) {
    return res.status(400).json({ error: 'orderId and message are required' });
  }
  try {
    const answer = await axios.post(process.env.PARTNER_URL, { orderId, message }, { timeout: 5000 });
    res.json({ sent: true, partner: answer.data });
  } catch {
    res.status(502).json({ error: 'partner unavailable' });
  }
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`notify-api listening on port ${port}`));
}

module.exports = app;
