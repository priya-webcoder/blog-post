import Post from "../models/Post.js";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";

// Create new post
export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    // Get logged-in user's ID
    const userId = req.user.userId || req.user.id;

    // Handle uploaded image
    const imageData = req.file
      ? {
          url: req.file.path || req.file.secure_url,
          public_id: req.file.filename || req.file.public_id,
        }
      : null;

    // Create and save post
    const newPost = await Post.create({
      title,
      content,
      image: imageData,
      author: userId,
    });

    res.status(201).json(newPost);
  } catch (error) {
    console.error("Create Post Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to create post", error: error.message });
  }
};

// Get all posts
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username email")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error("Get All Posts Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to fetch posts", error: error.message });
  }
};

// Get single post by ID
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id).populate("author", "username email");
    if (!post) return res.status(404).json({ message: "Post not found" });

    res.json(post);
  } catch (error) {
    console.error("Get Post Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to fetch post", error: error.message });
  }
};

// Update post
export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user.userId || req.user.id;
    if (post.author.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Update fields
    post.title = title || post.title;
    post.content = content || post.content;

    // Handle new image
    if (req.file) {
      if (post.image?.public_id) {
        try {
          await cloudinary.uploader.destroy(post.image.public_id);
        } catch (err) {
          console.error("Cloudinary delete error:", err.message);
        }
      }

      post.image = {
        url: req.file.path || req.file.secure_url,
        public_id: req.file.filename || req.file.public_id,
      };
    }

    const updated = await post.save();
    res.json(updated);
  } catch (error) {
    console.error("Update Post Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to update post", error: error.message });
  }
};

// Delete post
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user.userId || req.user.id;
    if (post.author.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Delete image from Cloudinary
    if (post.image?.public_id) {
      try {
        await cloudinary.uploader.destroy(post.image.public_id);
      } catch (err) {
        console.error("Cloudinary delete error:", err.message);
      }
    }

    await post.deleteOne();
    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Delete Post Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to delete post", error: error.message });
  }
};

// 👍 Toggle Like
export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params; // Post ID
    const userId = req.user.userId || req.user.id;

    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // unlike
      post.likes = post.likes.filter((uid) => uid.toString() !== userId);
    } else {
      // like
      post.likes.push(userId);
    }

    await post.save();
    res.json({
      message: isLiked ? "Unliked post" : "Liked post",
      likes: post.likes.length,
    });
  } catch (error) {
    console.error("Toggle Like Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to toggle like", error: error.message });
  }
};

// 💬 Add Comment
export const addComment = async (req, res) => {
  try {
    const { id } = req.params; // Post ID
    const { text } = req.body;
    const userId = req.user.userId || req.user.id;

    if (!text)
      return res.status(400).json({ message: "Comment text required" });

    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = {
      user: userId,
      text,
      createdAt: new Date(),
    };

    post.comments.push(comment);
    await post.save();

    res.status(201).json({ message: "Comment added", comments: post.comments });
  } catch (error) {
    console.error("Add Comment Error:", error.message);
    res
      .status(500)
      .json({ message: "Failed to add comment", error: error.message });
  }
};
