import express from 'express';
import db from '../utils/setupDb.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const genId = () => 'inv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM invoices WHERE user_id = ? ORDER BY created_at DESC').all(req.userId);
  res.json({ invoices: rows.map(r => ({ ...r, items: JSON.parse(r.items || '[]') })) });
});

router.post('/', authMiddleware, (req, res) => {
  const { number, client, email, due, addr, notes, items, total, btcTotal } = req.body;
  if (!client) return res.status(400).json({ error: 'Client name required' });
  const id = genId();
  db.prepare('INSERT INTO invoices (id, user_id, number, client, email, due, addr, notes, items, total, btc_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.userId, number, client, email || '', due || '', addr || '', notes || '', JSON.stringify(items || []), total, btcTotal || '');
  res.json({ invoice: db.prepare('SELECT * FROM invoices WHERE id = ?').get(id) });
});

router.put('/:id', authMiddleware, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE invoices SET status = ? WHERE id = ? AND user_id = ?').run(status, req.params.id, req.userId);
  res.json({ success: true });
});

router.delete('/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM invoices WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true });
});

export default router;
