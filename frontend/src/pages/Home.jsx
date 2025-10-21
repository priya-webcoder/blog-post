import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const Home = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await api.get("/posts");
        setPosts(response.data);
      } catch (error) {
        console.error("Failed to load posts:", error);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-10">
          Blog Posts 📝
        </h1>

        {posts.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">
            No posts yet. Start creating your first blog!
          </p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <div
                key={post._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition duration-300"
              >
                {/* Image from Cloudinary with fallback */}
                <img
                  src={
                    post.image?.url ||
                    "https://dummyimage.com/400x200/cccccc/000000.png&text=No+Image"
                  }
                  alt={post.title}
                  className="w-full h-52 object-cover"
                />

                <div className="p-5">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
                    {post.title}
                  </h2>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {post.content?.slice(0, 120)}...
                  </p>

                  <p className="text-xs text-gray-500 mb-4">
                    By{" "}
                    <strong className="text-gray-700">
                      {post.author?.username || "Unknown"}
                    </strong>{" "}
                    · {new Date(post.createdAt).toLocaleDateString()}
                  </p>

                  <Link
                    to={`/post/${post._id}`}
                    className="inline-block bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Read More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
