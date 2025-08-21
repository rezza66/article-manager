"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Link from "next/link";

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

export default function ArticleDetailClient({ id }: { id: string }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);

        // Fetch related articles (sama kategori, beda ID)
        if (res.data?.category?.id) {
          const relatedRes = await api.get("/articles", {
            params: {
              categoryId: res.data.category.id,
              limit: 4,
            },
          });

          setRelatedArticles(
            relatedRes.data.data.filter((a: Article) => a.id !== res.data.id)
          );
        }
      } catch (err) {
        console.error("Gagal fetch artikel:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchArticle();
  }, [id]);

  if (loading) return <p className="p-4">Loading...</p>;

  if (!article) return <p className="p-4">Artikel tidak ditemukan</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Artikel Utama */}
      <h1 className="text-3xl font-bold mb-4">{article.title}</h1>

      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt={article.title}
          className="mb-4 rounded-lg w-full object-cover"
        />
      )}

      <div
        className="prose prose-lg mb-6"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      <div className="text-sm text-gray-600 mb-10">
        <p>
          Ditulis oleh <span className="font-medium">{article.user.username}</span>
        </p>
        <p>
          Kategori: <span className="font-medium">{article.category.name}</span>
        </p>
        <p>
          Tanggal:{" "}
          {new Date(article.createdAt).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Artikel Terkait</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedArticles.map((ra) => (
              <Link
                key={ra.id}
                href={`/articles/${ra.id}`}
                className="block border rounded-lg overflow-hidden shadow hover:shadow-lg transition"
              >
                {ra.imageUrl && (
                  <img
                    src={ra.imageUrl}
                    alt={ra.title}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-3">
                  <h3 className="font-medium text-lg">{ra.title}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(ra.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
