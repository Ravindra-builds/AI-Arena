import express from "express";
import cors from "cors";
import arenaRoutes from './routes/arena.routes.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { clerkMiddleware } from '@clerk/express'
import { config } from "./config/env.js"

const CLIENT_URL=config.clientURL;

const app = express();


app.use(
  cors({
    origin: CLIENT_URL, 
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/arena",clerkMiddleware(), arenaRoutes);
 
app.use(errorHandler);

app.get("/health",(req,res)=>{
    return res.json({message:"Server running fine!"})
})
export default app;
