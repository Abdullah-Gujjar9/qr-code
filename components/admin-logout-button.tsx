import { signOutAdmin } from "@/app/admin/login/actions";

export function AdminLogoutButton() {
  return (
    <form action={signOutAdmin}>
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#cfd8d2] bg-[#f7faf8] px-4 text-sm font-semibold text-[#1e322b] transition hover:bg-[#eef4f0]"
        type="submit"
      >
        Sign out
      </button>
    </form>
  );
}
