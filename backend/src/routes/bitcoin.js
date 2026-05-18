import express from 'express';

const router = express.Router();
const MEMPOOL = process.env.MEMPOOL_API || 'https://mempool.space/api';
const COINGECKO = process.env.COINGECKO_API || 'https://api.coingecko.com/api/v3';

// Live BTC + crypto prices
router.get('/prices', async (req, res) => {
  try {
    const r = await fetch(`${COINGECKO}/simple/price?ids=bitcoin,ethereum,solana,litecoin&vs_currencies=usd&include_24hr_change=true`);
    const d = await r.json();
    res.json(d);
  } catch (e) {
    res.status(502).json({ error: 'Price fetch failed', btc: 65000 });
  }
});

// Network fee rates
router.get('/fees', async (req, res) => {
  try {
    const r = await fetch(`${MEMPOOL}/v1/fees/recommended`);
    res.json(await r.json());
  } catch (e) {
    res.status(502).json({ error: 'Fee fetch failed' });
  }
});

// Verify transaction
router.get('/tx/:txid', async (req, res) => {
  try {
    const r = await fetch(`${MEMPOOL}/tx/${req.params.txid}`);
    if (!r.ok) return res.status(404).json({ error: 'Transaction not found' });
    res.json(await r.json());
  } catch (e) {
    res.status(502).json({ error: 'Mempool fetch failed' });
  }
});

// Mempool stats
router.get('/mempool', async (req, res) => {
  try {
    const r = await fetch(`${MEMPOOL}/mempool`);
    res.json(await r.json());
  } catch (e) {
    res.status(502).json({ error: 'Mempool fetch failed' });
  }
});

export default router;
