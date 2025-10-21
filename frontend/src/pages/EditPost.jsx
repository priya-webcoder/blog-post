import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import toast from "react-hot-toast";

const EditPost = () => {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null); // new file
  const [existingImage, setExistingImage] = useState(""); // current image URL
  const navigate = useNavigate();

  useEffect(() => {
    const loadPost = async () => {
      try {
        const response = await api.get(`/posts/${id}`);
        setTitle(response.data.title);
        setContent(response.data.content);
        setExistingImage(response.data.image?.url || ""); // load current image
      } catch (error) {
        console.error("Failed to load the post", error);
        toast.error("Failed to load post 😞");
      }
    };
    loadPost();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      if (image) formData.append("image", image); // only append new image

      await api.put(`/posts/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("✅ Post updated successfully!");
      navigate(`/post/${id}`);
    } catch (error) {
      console.error("Update post error:", error);
      toast.error("❌ Update failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center p-6">
      <div className="bg-white/90 backdrop-blur-md shadow-2xl rounded-2xl w-full max-w-2xl p-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Edit Post
        </h2>
        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Post Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a catchy title..."
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Post Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your story here..."
              rows={10}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            />
          </div>

          {/* Existing Image */}
          {existingImage && !image && (
            <div className="mt-3">
              <p className="text-gray-700 mb-1">Current Image:</p>
              <img
                src={existingImage}
                alt="Current"
                className="w-48 h-48 object-cover rounded-lg"
              />
            </div>
          )}

          {/* New Image Upload */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Upload New Image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
            />
            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-48 h-48 object-cover mt-2 rounded-lg"
              />
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 rounded-xl hover:opacity-90 transition duration-300 shadow-md"
          >
            Save Changes 💾
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditPost;
