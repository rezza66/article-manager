"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginSchema } from "@/types/auth";
import api from "@/lib/axios";
import { setCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  });

const onSubmit = async (data: LoginSchema) => {
  try {
    setLoading(true);
    const res = await api.post("/auth/login", data);

    const { token, role } = res.data;

    // simpan cookie
    setCookie("token", token);
    setCookie("role", role);

    if (role === "Admin") {
      router.push("/admin/articles");
    } else {
      router.push("/user/articles");
    }
  } catch (err: any) {
    alert(err.response?.data?.message || "Login gagal");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="max-w-sm mx-auto py-10">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label>Username</Label>
          <Input {...register("username")} placeholder="Username" />
          {errors.username && <p className="text-red-500 text-sm">{errors.username.message}</p>}
        </div>
        <div>
          <Label>Password</Label>
          <Input {...register("password")} type="password" placeholder="Password" />
          {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Loading..." : "Login"}
        </Button>
      </form>
    </div>
  );
}
