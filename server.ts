import express from 'express';
import path from 'path';
import cors from 'cors';
import morgan from 'morgan';
import Database from 'better-sqlite3';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.sqlite');
db.pragma('journal_mode = WAL');

// 1. Инициализация таблиц (SQL-комментарии удалены из строк для стабильности)
db.exec(`
  CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price TEXT,
    area TEXT,
    type TEXT,
    rooms TEXT,
    status TEXT,
    imageUrl TEXT,
    images TEXT,
    location TEXT,
    city TEXT,
    features TEXT,
    planUrl TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    date TEXT,
    excerpt TEXT,
    image TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );
`);

// 2. Миграция базы данных (вынесена отдельно)
try {
  db.prepare('ALTER TABLE news ADD COLUMN image TEXT').run();
} catch (e) {
  // Игнорируем, если колонка уже существует
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));

  // --- API Routes ---

  // Properties API
  app.get('/api/properties', (req, res) => {
    try {
      const properties = db.prepare('SELECT * FROM properties ORDER BY createdAt DESC').all();
      const formatted = properties.map((p: any) => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : [],
        features: p.features ? JSON.parse(p.features) : []
      }));
      res.json(formatted);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  });

  app.get('/api/properties/:id', (req, res) => {
    const { id } = req.params;
    try {
      const property = db.prepare('SELECT * FROM properties WHERE id = ?').get(id);
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }
      const p = property as any;
      res.json({
        ...p,
        images: p.images ? JSON.parse(p.images) : [],
        features: p.features ? JSON.parse(p.features) : []
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch property' });
    }
  });

  app.post('/api/properties', (req, res) => {
    const { id, title, description, price, area, type, rooms, status, imageUrl, images, location, city, features, planUrl } = req.body;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    try {
      db.prepare(`
        INSERT INTO properties (id, title, description, price, area, type, rooms, status, imageUrl, images, location, city, features, planUrl, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id || Math.random().toString(36).substr(2, 9),
        title, description, price, area, type, rooms, status, imageUrl, 
        JSON.stringify(images || []), 
        JSON.stringify(location || null), city, 
        JSON.stringify(features || []), 
        planUrl, createdAt, updatedAt
      );
      res.status(201).json({ message: 'Property created' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create property' });
    }
  });

  app.put('/api/properties/:id', (req, res) => {
    const { id } = req.params;
    const { title, description, price, area, type, rooms, status, imageUrl, images, location, city, features, planUrl } = req.body;
    const updatedAt = new Date().toISOString();

    try {
      db.prepare(`
        UPDATE properties SET 
          title = ?, description = ?, price = ?, area = ?, type = ?, rooms = ?, 
          status = ?, imageUrl = ?, images = ?, location = ?, city = ?, 
          features = ?, planUrl = ?, updatedAt = ?
        WHERE id = ?
      `).run(
        title, description, price, area, type, rooms, status, imageUrl, 
        JSON.stringify(images || []), 
        JSON.stringify(location || null), city, 
        JSON.stringify(features || []), 
        planUrl, updatedAt, id
      );
      res.json({ message: 'Property updated' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update property' });
    }
  });

  app.delete('/api/properties/:id', (req, res) => {
    const { id } = req.params;
    try {
      db.prepare('DELETE FROM properties WHERE id = ?').run(id);
      res.json({ message: 'Property deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete property' });
    }
  });

  // News API
  app.get('/api/news', (req, res) => {
    try {
      const news = db.prepare('SELECT * FROM news ORDER BY createdAt DESC').all();
      res.json(news);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch news' });
    }
  });

  app.get('/api/news/:id', (req, res) => {
    const { id } = req.params;
    try {
      const news = db.prepare('SELECT * FROM news WHERE id = ?').get(id);
      if (!news) {
        return res.status(404).json({ error: 'News item not found' });
      }
      res.json(news);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch news item' });
    }
  });

  app.post('/api/news', (req, res) => {
    const { id, title, content, date, excerpt, image } = req.body;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    try {
      db.prepare(`
        INSERT INTO news (id, title, content, date, excerpt, image, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id || Math.random().toString(36).substr(2, 9),
        title, 
        content || '', 
        date || createdAt, 
        excerpt || '', 
        image || '', 
        createdAt, 
        updatedAt
      );
      res.status(201).json({ message: 'News created' });
    } catch (error) {
      console.error('News Create Error:', error);
      res.status(500).json({ error: 'Failed to create news' });
    }
  });

  app.put('/api/news/:id', (req, res) => {
    const { id } = req.params;
    const { title, content, date, excerpt, image } = req.body;
    const updatedAt = new Date().toISOString();

    try {
      db.prepare(`
        UPDATE news SET 
          title = ?, content = ?, date = ?, excerpt = ?, image = ?, updatedAt = ?
        WHERE id = ?
      `).run(
        title, 
        content || '', 
        date || updatedAt, 
        excerpt || '', 
        image || '', 
        updatedAt, 
        id
      );
      res.json({ message: 'News updated' });
    } catch (error) {
      console.error('News Update Error:', error);
      res.status(500).json({ error: 'Failed to update news' });
    }
  });

  app.delete('/api/news/:id', (req, res) => {
    const { id } = req.params;
    try {
      db.prepare('DELETE FROM news WHERE id = ?').run(id);
      res.json({ message: 'News deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete news' });
    }
  });

  // --- Vite & SPA Setup ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();