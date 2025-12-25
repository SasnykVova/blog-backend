import { body } from "express-validator";

export const loginValidation = [
  body("email", "Email is't correct!").isEmail(),
  body("password", "Password must be min 6 charaters!").isLength({ min: 6 }),
];

export const registerValidation = [
  body("email", "Email is't correct!").isEmail(),
  body("password", "Password must be min 6 charaters!").isLength({ min: 6 }),
  body("fullName", "Full name must be min 3 charaters!").isLength({ min: 3 }),
  body("avatarUrl", "Avatar must be url!").optional().isURL(),
];

export const postCreateValidation = [
  body("title", "Title is requred and must be min 3 charaters!")
    .isLength({ min: 3 })
    .isString(),
  body("text", "Post text is requred and must be min 10 charaters!")
    .isLength({ min: 10 })
    .isString(),
  body("tags", "Tags must be a string!").optional().isString(),
  body("imageUrl", "Post image must be url!").optional().isURL(),
];
