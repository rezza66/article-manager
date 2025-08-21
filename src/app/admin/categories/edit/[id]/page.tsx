"use client";

import { useSearchParams, useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema, CategorySchema } from "@/types/category";
import api from "@/lib/axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";

export default function EditCategoryPage() {
  const searchParams = useSearchParams();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CategorySchema>({
    resolver: zodResolver(categorySchema),
  });

  // Prefill dari query param
  useEffect(() => {
    const nameFromQuery = searchParams.get("name");
    if (nameFromQuery) {
      setValue("name", nameFromQuery);
    }
  }, [searchParams, setValue]);

  const onSubmit = async (data: CategorySchema) => {
    try {
      setLoading(true);
      await api.put(`/categories/${params.id}`, data);
      router.push("/categories");
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal mengedit kategori");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto py-10">
      <h1 className="text-2xl font-bold mb-4">Edit Kategori</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label>Nama Kategori</Label>
          <Input {...register("name")} placeholder="Nama kategori" />
          {errors.name && (
            <p className="text-red-500 text-sm">{errors.name.message}</p>
          )}
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Loading..." : "Update"}
        </Button>
      </form>
    </div>
  );
}
