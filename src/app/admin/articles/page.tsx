"use client";

import { useEffect, useState, useMemo } from "react";
import api from "@/lib/axios";
import { debounce } from "@/lib/debounce";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const fetchArticles = async (query?: string, pageNum?: number) => {
    try {
      const res = await api.get("/articles", {
        params: {
          search: query || "",
          page: pageNum || 1,
          limit,
        },
      });
      setArticles(res.data.data);
      setTotal(res.data.total || res.data.data.length);
    } catch (err) {
      console.error(err);
    }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setPage(1);
        fetchArticles(value, 1);
      }, 400),
    []
  );

  useEffect(() => {
    fetchArticles(search, page);
  }, [page]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">List Articles</h1>

      {/* Header: Search + Create */}
      <div className="flex items-center justify-between mb-4">
        <Input
          placeholder="Cari artikel..."
          className="max-w-xs"
          onChange={(e) => {
            setSearch(e.target.value);
            debouncedSearch(e.target.value);
          }}
        />
        <Link href="/admin/articles/create">
          <Button>Tambah Artikel</Button>
        </Link>
      </div>

      {/* Table */}
      {articles.length === 0 ? (
        <p>Tidak ada artikel ditemukan.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-2 border">Gambar</th>
              <th className="p-2 border">Judul</th>
              <th className="p-2 border">Kategori</th>
              <th className="p-2 border">Author</th>
              <th className="p-2 border">Tanggal</th>
              <th className="p-2 border">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((art) => (
              <tr key={art.id}>
                <td className="p-2 border">
                  {art.imageUrl ? (
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    <span className="text-gray-400">No Image</span>
                  )}
                </td>
                <td className="p-2 border">
                  <Link
                    href={`/articles/${art.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {art.title}
                  </Link>
                </td>

                <td className="p-2 border">{art.category?.name}</td>
                <td className="p-2 border">{art.user?.username}</td>
                <td className="p-2 border">
                  {new Date(art.createdAt).toLocaleDateString()}
                </td>
                <td className="p-2 border">
                  <Link
                    href={{
                      pathname: `/admin/articles/edit/${art.id}`,
                      query: {
                        title: art.title,
                        content: art.content,
                        categoryId: art.category?.id,
                        imageUrl: art.imageUrl || "",
                      },
                    }}
                    className="text-blue-600 hover:underline mr-2"
                  >
                    Edit
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={async () => {
                      if (confirm("Yakin hapus artikel ini?")) {
                        try {
                          await api.delete(`/articles/${art.id}`);
                          fetchArticles(search, page);
                        } catch (err) {
                          alert("Gagal menghapus artikel");
                        }
                      }
                    }}
                  >
                    Hapus
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex gap-2 mt-6">
          <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Prev
          </Button>
          <span className="self-center">Halaman {page}</span>
          <Button
            disabled={page * limit >= total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
