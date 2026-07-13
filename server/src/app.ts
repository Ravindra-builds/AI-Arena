import express from "express";
import cors from "cors";
import arenaRoutes from './routes/arena.routes.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/arena", arenaRoutes);

app.use(errorHandler);

export default app;
