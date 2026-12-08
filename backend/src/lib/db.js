import mongoose from "mongoose";
import { config } from "../config.js";

export const connectDb = () => mongoose.connect(config.mongoUrl, { serverSelectionTimeoutMS: 5000 });

export const isDbUp = () => mongoose.connection.readyState === 1;
