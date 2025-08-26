import express from 'express';
import cors from 'cors';
import { registerRoutes } from './routes.js';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

registerRoutes(app);

app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});