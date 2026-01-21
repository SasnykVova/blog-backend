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

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

app.use(
  cors({
    origin: [process.env.CLIENT_URL],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, "uploads");
  },
  filename: (_req, file, callback) => {
    callback(null, file.originalname);
  },
});

const upload = multer({ storage });

app.use(express.json());

const PORT = process.env.PORT || 3003;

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
    url: `/uploads/${req.file.originalname}`,
  });
});

app.use("/uploads", express.static("uploads"));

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

app.listen(PORT, (error) => {
  if (error) {
    return console.log(error);
  } else {
    console.log("Server launched...");
  }
});
