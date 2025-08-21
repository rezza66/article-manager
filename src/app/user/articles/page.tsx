"use client";

import { useEffect, useState, useMemo } from "react";
import api from "@/lib/axios";
import { debounce } from "@/lib/debounce";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Category {
  id: string;
  name: string;
}
interface Article {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  category: Category;
  user: { username: string };
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 9;

  const fetchArticles = async (query = "", categoryId = "", pageNum = 1) => {
    try {
      const res = await api.get("/articles", {
        params: { search: query, categoryId, page: pageNum, limit },
      });
      setArticles(res.data.data);
      setTotal(res.data.total || res.data.data.length);
    } catch (err) {
      console.error(err);
    }
  };

  // debounce hanya untuk update search state
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value);
        setPage(1);
      }, 400),
    []
  );

  // setiap search / kategori / page berubah -> fetch
  useEffect(() => {
    fetchArticles(search, selectedCategory, page);
  }, [search, selectedCategory, page]);

  useEffect(() => {
    fetchArticles();
  }, []);

  return (
    <div>
      <Navbar
        onCategoryChange={(id) => {
          setSelectedCategory(id);
          setPage(1);
        }}
        onSearchChange={(val) => {
          debouncedSearch(val);
        }}
      />

      <div className="max-w-6xl mx-auto p-6">
        {articles.length === 0 ? (
          <p className="text-center">Tidak ada artikel ditemukan.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {articles.map((art) => (
              <Link
                href={`/user/articles/${art.id}`}
                key={art.id}
                className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition bg-white"
              >
                {art.imageUrl && (
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  <p className="text-gray-500 text-sm mb-2">
                    {new Date(art.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <h2 className="font-bold text-lg mb-2">{art.title}</h2>
                  <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                    {art.content.slice(0, 120)}...
                  </p>
                  <div className="flex gap-2">
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                      {art.category.name}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {art.user.username}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {total > limit && (
          <div className="flex justify-center gap-4 mt-8">
            <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span className="self-center">Page {page}</span>
            <Button
              disabled={page * limit >= total}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      <footer className="bg-blue-500 py-6 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-center text-center text-gray-200 text-sm px-6">
          <p>© 2026 Blog genzet. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
