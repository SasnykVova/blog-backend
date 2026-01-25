import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import cors from "cors";
import fs from "fs";

import {
  registerValidation,
  loginValidation,
  postCreateValidation,
  createCommentValidator,
  updateUserValidator,
} from "./validations.js";

import { checkAuth, handleValidationErrors } from "./utils/index.js";

import dotenv from "dotenv";
dotenv.config();

import {
  UserController,
  PostController,
  CommentController,
} from "./controllers/index.js";

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("DB connection success!"))
  .catch((error) => console.error(error));

const app = express();

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    const isVercel = origin.endsWith(".vercel.app");
    const isLocal = origin.startsWith("http://localhost");

    if (isVercel || isLocal) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};

app.use(cors(corsOptions));

app.options(/.*/, cors(corsOptions));

if (!process.env.VERCEL) {
  if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, "uploads");
  },
  filename: (_req, file, callback) => {
    callback(null, file.originalname);
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
});

app.use(express.json());

app.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  UserController.login,
);
app.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  UserController.register,
);
app.get("/me", checkAuth, UserController.getMe);

app.put(
  "/me",
  checkAuth,
  updateUserValidator,
  handleValidationErrors,
  UserController.updateMe,
);

app.post("/uploads", checkAuth, upload.single("image"), (req, res) => {
  res.json({
    message: "File received, but not stored",
    filename: req.file.originalname,
  });
});

// app.post("/uploads", checkAuth, upload.single("image"), (req, res) => {
//   res.json({
//     url: `/uploads/${req.file.originalname}`,
//   });
// });
// app.use("/uploads", express.static("uploads"));

app.get("/posts", PostController.getAll);
app.get("/posts/:id", PostController.getOne);
app.post(
  "/posts",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.create,
);
app.delete("/posts/:id", checkAuth, PostController.remove);
app.patch(
  "/posts/:id",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.update,
);

app.post(
  "/:postId/comments",
  checkAuth,
  createCommentValidator,
  handleValidationErrors,
  CommentController.create,
);

app.get("/:postId/comments", CommentController.getCommentsByPostId);
app.get("/comments", CommentController.getRecentCommnets);

app.get("/tags", PostController.getPopularTags);

export default app;
