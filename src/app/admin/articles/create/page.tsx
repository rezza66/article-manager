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
import { useRouter } from "next/navigation";

interface Category {
  id: string;
  name: string;
}

export default function CreateArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);

  // fetch categories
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
      let uploadedImageUrl: string | null = null;

      // kalau ada gambar → upload ke /upload
      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadRes = await api.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        uploadedImageUrl = uploadRes.data.imageUrl;
      }

      // buat artikel
      await api.post("/articles", {
        title,
        content,
        categoryId,
        imageUrl: uploadedImageUrl,
      });

      alert("Artikel berhasil dibuat!");
      router.push("/admin/articles");
    } catch (err) {
      console.error(err);
      alert("Gagal membuat artikel");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Tambah Artikel</h1>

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
          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="w-40 h-28 object-cover mb-2 rounded border"
            />
          )}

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

        <Button type="submit">Simpan</Button>
      </form>
    </div>
  );
}
