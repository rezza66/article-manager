"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";
import { deleteCookie } from "cookies-next";
import { useRouter } from "next/navigation";

// shadcn/ui
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Category {
  id: string;
  name: string;
}

export default function Navbar({
  onCategoryChange,
  onSearchChange,
}: {
  onCategoryChange?: (id: string) => void;
  onSearchChange?: (val: string) => void;
}) {
  const [username, setUsername] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/auth/profile");
        if (res.data.username) {
          setUsername(res.data.username);
        } else if (res.data.user?.username) {
          setUsername(res.data.user.username);
        }
      } catch (err) {
        console.error("Gagal fetch profile:", err);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data.data || []);
      } catch (err) {
        console.error("Gagal fetch kategori:", err);
      }
    };

    fetchProfile();
    fetchCategories();
  }, []);

  const handleLogout = () => {
    deleteCookie("token");
    deleteCookie("role");
    deleteCookie("username");
    router.push("/auth/login");
  };

  return (
    <div className="bg-blue-600 text-white">
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Baris atas: logo kiri, user kanan */}
        <div className="flex justify-between items-center mb-10">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded" />
            <span className="font-bold text-lg">Logoipsum</span>
          </div>

          {/* User */}
          {username && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-2 cursor-pointer">
                  <div className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center font-bold">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{username}</span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={handleLogout}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Judul & Subjudul */}
        <div className="text-center mb-8">
          <p className="text-sm">Blog genzet</p>
          <h1 className="text-3xl font-bold mb-2">
            The Journal : Design Resources, Interviews, and Industry News
          </h1>
          <p className="text-white/80">Your daily dose of design insights!</p>
        </div>

        {/* Select + Search */}
        <div className="flex justify-center">
          <div className="flex bg-white rounded-md overflow-hidden w-full max-w-xl">
            <select
              className="px-3 py-2 text-black border-r"
              onChange={(e) => onCategoryChange?.(e.target.value)}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <Input
              placeholder="Search articles"
              className="flex-1 border-none focus-visible:ring-0 text-black"
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
