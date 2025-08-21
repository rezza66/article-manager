"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams, useParams } from "next/navigation";

interface Category {
  id: string;
  name: string;
}

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;

  const [title, setTitle] = useState(searchParams.get("title") || "");
  const [content, setContent] = useState(searchParams.get("content") || "");
  const [categoryId, setCategoryId] = useState(
    searchParams.get("categoryId") || ""
  );
  const [imageUrl, setImageUrl] = useState(searchParams.get("imageUrl") || "");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);

  // Fetch kategori
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data.data || []);
      } catch (err) {
        console.error("Gagal fetch kategori", err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      let uploadedImageUrl = imageUrl;

      // Kalau ada gambar baru dipilih → upload dulu ke /upload
      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadRes = await api.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        uploadedImageUrl = uploadRes.data.imageUrl;
      }

      // Update artikel
      await api.put(`/articles/${id}`, {
        title,
        content,
        categoryId,
        imageUrl: uploadedImageUrl,
      });

      alert("Artikel berhasil diperbarui!");
      router.push("/admin/articles");
    } catch (err) {
      console.error("Gagal update artikel", err);
      alert("Gagal update artikel");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Artikel</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Judul</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masukkan judul artikel"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Konten</label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis konten artikel"
            rows={6}
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Kategori</label>
          <Select value={categoryId} onValueChange={(val) => setCategoryId(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories
                .filter((cat) => cat.id && cat.id.trim() !== "")
                .map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block mb-1 font-medium">Gambar</label>

          {/* Preview */}
          {preview ? (
            <img
              src={preview}
              alt="Preview Baru"
              className="w-40 h-28 object-cover mb-2 rounded border"
            />
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt="Gambar Lama"
              className="w-40 h-28 object-cover mb-2 rounded border"
            />
          ) : null}

          <Input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              setImage(file);
              if (file) {
                setPreview(URL.createObjectURL(file));
              } else {
                setPreview(null);
              }
            }}
          />
        </div>

        <Button type="submit">Simpan Perubahan</Button>
      </form>
    </div>
  );
}
