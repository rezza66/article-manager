import { deleteCookie } from "cookies-next";
import { useRouter } from "next/navigation";

export function useLogout() {
  const router = useRouter();
  const logout = () => {
    deleteCookie("token");
    deleteCookie("role");
    router.push("/login");
  };
  return { logout };
}
