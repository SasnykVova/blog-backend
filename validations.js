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
  body("tags", "Tags must be a string!").isArray(),
  body("imageUrl", "Post image must be url!").isLength({ min: 3 }),
];

export const createCommentValidator = [
  body("content")
    .isString()
    .notEmpty()
    .withMessage("Content is required")
    .isLength({ max: 2000 })
    .withMessage("Content must be at most 2000 characters"),

  body("parentId")
    .optional({ nullable: true })
    .isString()
    .withMessage("parentId must be a string"),
];

export const updateUserValidator = [
  body("fullName", "Full name must be min 3 charaters!").isLength({ min: 3 }),
  body("email", "Email is't correct!").isEmail(),
  body("avatarUrl").optional({ nullable: true }),
];
