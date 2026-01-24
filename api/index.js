import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import app from "../app.js";
import Cors from "micro-cors";

const cors = Cors({
  origin: process.env.CLIENT_URL,
  allowCredentials: true,
  allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});

let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGO_URI);
  isConnected = true;
}

async function handler(req, res) {
  await connectDB();
  return app(req, res);
}

export default cors(handler);
