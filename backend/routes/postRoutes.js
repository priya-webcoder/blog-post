import express from "express";
const router = express.Router();
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/multer.js";

//local routes
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
} from "../controllers/postController.js";

// 📦 Public Routes
router.get("/", getAllPosts); // Get all posts
router.get("/:id", getPostById); // Get single post

// 🔐 Protected Routes
router.post("/", protect, upload.single("image"), createPost); // Create a new post
router.put("/:id", protect, upload.single("image"), updatePost); // Update post
router.delete("/:id", protect, deletePost); // Delete post

// ❤️ Like / 💬 Comment Routes (protected)
router.post("/:id/like", protect, toggleLike); // Like or unlike a post
router.post("/:id/comment", protect, addComment); // Add a comment to a post

export default router;
