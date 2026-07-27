import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import generateRoute from './routes/generate.js';

// Setup environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Resolve directories (useful if serving static assets or files in the future)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Enable CORS
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], // standard Vite URLs
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express middleware
app.use(express.json({ limit: '10mb' })); // Support larger text inputs

// API Route registrations
app.use('/api/generate', generateRoute);

// Simple healthcheck route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected error occurred on the server',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`[Server] Study Assistant Backend running on port ${PORT}`);
});
