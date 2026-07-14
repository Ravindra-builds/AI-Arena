import express from "express";
import cors from "cors";
import arenaRoutes from './routes/arena.routes.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { clerkMiddleware } from '@clerk/express'

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/arena",clerkMiddleware(), arenaRoutes);
 
app.use(errorHandler);

app.get("/health",(req,res)=>{
    return res.json({message:"Server running fine!"})
})
export default app;
