import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api";
import toast from "react-hot-toast";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // 🧠 Fetch post details
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data);
        setLikes(res.data.likes?.length || 0);
        setComments(res.data.comments || []); // assuming backend sends comments array
      } catch (err) {
        console.error("Error fetching post:", err);
        toast.error("❌ Failed to load post");
      }
    };
    fetchPost();
  }, [id]);

  // ❤️ Like handler
  const handleLike = async () => {
    try {
      const res = await api.post(`/posts/${id}/like`);
      setLikes(res.data.likes);
      setIsLiked(!isLiked);
      toast.success(res.data.message || "❤️ Liked post");
    } catch (err) {
      console.error("Error liking post:", err);
      toast.error("❌ Failed to like post");
    }
  };

  // 💬 Add comment handler
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return toast.error("Please write a comment!");

    try {
      const res = await api.post(`/posts/${id}/comment`, { text: newComment });
      setComments(res.data.comments); // updated comment list from backend
      setNewComment("");
      toast.success("💬 Comment added!");
    } catch (err) {
      console.error("Error adding comment:", err);
      toast.error("❌ Failed to add comment");
    }
  };

  // 🗑 Delete post
  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await api.delete(`/posts/${id}`);
        toast.success("🗑️ Post deleted successfully!");
        navigate("/");
      } catch (err) {
        console.error("Failed to delete post:", err);
        toast.error("❌ Failed to delete post. Please try again.");
      }
    }
  };

  if (!post)
    return <p className="text-center text-gray-500 mt-10">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto bg-white shadow-md rounded-lg p-6 mt-10">
      <img
        src={
          post.image?.url ||
          "https://dummyimage.com/400x200/cccccc/000000.png&text=No+Image"
        }
        alt={post.title}
        className="w-full h-64 object-cover rounded-md mb-6"
      />

      <h1 className="text-3xl font-bold text-gray-800 mb-3">{post.title}</h1>

      <p className="text-sm text-gray-500 mb-4">
        By <strong className="text-gray-700">{post.author?.username}</strong> ·{" "}
        {new Date(post.createdAt).toLocaleDateString()}
      </p>

      <p className="text-gray-700 leading-relaxed mb-6">{post.content}</p>

      {/* ❤️ Like Section */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleLike}
          className={`px-4 py-2 rounded-md text-white transition ${
            isLiked ? "bg-pink-600" : "bg-gray-600"
          }`}
        >
          {isLiked ? "💔 Unlike" : "❤️ Like"}
        </button>
        <span className="text-gray-700 font-medium">{likes} Likes</span>
      </div>

      {/* 💬 Comments Section */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Comments 💬
        </h2>

        <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-grow border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
          >
            Post
          </button>
        </form>

        {comments.length > 0 ? (
          <ul className="space-y-3">
            {comments.map((c, index) => (
              <li
                key={index}
                className="border-b pb-2 text-gray-700 flex items-start gap-2"
              >
                <span className="font-semibold">
                  {c.user?.username || "User"}:
                </span>
                <span>{c.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No comments yet. Be the first!</p>
        )}
      </div>

      <div className="flex justify-end gap-4 mt-8">
        <Link
          to={`/edit/${id}`}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
        >
          Edit
        </Link>
        <button
          onClick={handleDelete}
          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default PostDetail;
