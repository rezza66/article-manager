"use client";

import { useEffect, useState, useMemo } from "react";
import api from "@/lib/axios";
import { debounce } from "@/lib/debounce";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  createdAt: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const fetchCategories = async (query?: string, pageNum?: number) => {
    try {
      const res = await api.get("/categories", {
        params: {
          search: query || "",
          page: pageNum || 1,
          limit,
        },
      });
      setCategories(res.data.data);
      setTotal(res.data.total || res.data.data.length);
    } catch (err) {
      console.error(err);
    }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setPage(1);
        fetchCategories(value, 1);
      }, 400),
    []
  );

  useEffect(() => {
    fetchCategories(search, page);
  }, [page]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">List Categories</h1>

      {/* Search + Tambah Button */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
        <Input
          placeholder="Cari kategori..."
          onChange={(e) => {
            setSearch(e.target.value);
            debouncedSearch(e.target.value);
          }}
          className="md:w-1/3"
        />
        <Link href="/categories/create">
          <Button>Tambah Kategori</Button>
        </Link>
      </div>

      {/* Table */}
      {categories.length === 0 ? (
        <p>Tidak ada kategori ditemukan.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-2 border">Nama</th>
              <th className="p-2 border">Tanggal Dibuat</th>
              <th className="p-2 border">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-2 border">{cat.name}</td>
                <td className="p-2 border">
                  {new Date(cat.createdAt).toLocaleDateString()}
                </td>
                <td className="p-2 border">
                  <Link
                    href={{
                      pathname: `/categories/edit/${cat.id}`,
                      query: { name: cat.name },
                    }}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>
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
