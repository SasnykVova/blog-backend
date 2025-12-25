import express from "express";
import mongoose from "mongoose";
import multer from "multer";

import {
  registerValidation,
  loginValidation,
  postCreateValidation,
} from "./validations.js";

import { checkAuth, handleValidationErrors } from "./utils/index.js";

import { UserController, PostController } from "./controllers/index.js";

mongoose
  .connect(
    "mongodb+srv://sasnykvova_db_user:wRJjLSX8xa3VDSZm@cluster0.p0zctbr.mongodb.net/blog?appName=Cluster0"
  )
  .then(() => console.log("DB connection success!"))
  .catch((error) => console.error(error));

const app = express();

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

const PORT = 3003;

app.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  UserController.login
);
app.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  UserController.register
);
app.get("/me", checkAuth, UserController.getMe);

app.post("/uploads", checkAuth, upload.single("image"), (req, res) => {
  res.json({
    url: `/uploads/${req.file.originalname}`,
  });
});

app.get("/posts", PostController.getAll);
app.get("/posts/:id", PostController.getOne);
app.post(
  "/posts",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.create
);
app.delete("/posts/:id", checkAuth, PostController.remove);
app.patch(
  "/posts/:id",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.update
);

app.listen(PORT, (error) => {
  if (error) {
    return console.log(error);
  } else {
    console.log("Server launched...");
  }
});
