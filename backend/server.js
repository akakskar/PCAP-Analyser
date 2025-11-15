import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pcapRoutes from './routes/pcapRoutes.js';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 3001;

// Upload dir setup
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

app.use(cors());
app.use(express.json());
app.use('/api', pcapRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));