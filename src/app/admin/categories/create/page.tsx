"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema, CategorySchema } from "@/types/category";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function CreateCategoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CategorySchema>({
    resolver: zodResolver(categorySchema),
  });

  const onSubmit = async (data: CategorySchema) => {
    try {
      setLoading(true);
      await api.post("/categories", data);
      router.push("/categories"); // kembali ke list categories
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal membuat kategori");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto py-10">
      <h1 className="text-2xl font-bold mb-4">Tambah Kategori</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label>Nama Kategori</Label>
          <Input {...register("name")} placeholder="Nama kategori" />
          {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Loading..." : "Simpan"}
        </Button>
      </form>
    </div>
  );
}
