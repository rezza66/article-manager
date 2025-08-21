"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/axios";

interface Article {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  category: {
    id: string;
    name: string;
  };
  user: {
    id: string;
    username: string;
  };
}

export default function ArticleDetailPage() {
  const params = useParams();
  const { id } = params; // ambil id dari URL
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchArticle = async () => {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        console.error("Gagal fetch artikel", err);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) return <p className="p-6">Loading...</p>;
  if (!article) return <p className="p-6">Artikel tidak ditemukan.</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">{article.title}</h1>

      <div className="text-sm text-gray-600 mb-2">
        Oleh <span className="font-medium">{article.user?.username}</span> •{" "}
        {new Date(article.createdAt).toLocaleDateString()} •{" "}
        <span className="italic">{article.category?.name}</span>
      </div>

      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full rounded-lg shadow mb-6"
        />
      )}

      {/* konten bisa berupa html (misalnya ada tag <p>, <strong>, dll) */}
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
    </div>
  );
}
