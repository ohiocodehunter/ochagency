import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import 'dotenv/config';
import app from './app.js';
import { connectDB } from './db.js';
import { ensureSeeded } from './seedData.js';

const PORT = process.env.PORT || 5050;
const distDir = path.resolve(process.cwd(), 'dist');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, async () => {
  console.log(`Karan OCH MERN API running on http://localhost:${PORT}`);
  try {
    await connectDB();
    await ensureSeeded();
    console.log('MongoDB connected and seeded.');
  } catch (err) {
    console.error('MongoDB startup connection failed:', err.message);
  }
});
