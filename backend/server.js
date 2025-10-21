import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

dotenv.config();

const app = express();

//Middleware
app.use(
  cors({
    // ✅ Allow frontend (Vite) to connect properly
    origin: "http://localhost:5173", // ✅ your frontend (Vite) app
    credentials: true, // if you use cookies for auth
  })
);
app.use(express.json());

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

//Connect to mongodb and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Mongodb Connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on post ${process.env.PORT}`)
    );
  })
  .catch((err) => console.log("DB connection error", err));
