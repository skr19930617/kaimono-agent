"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "ダッシュボード" },
  { href: "/inventory", label: "在庫管理" },
  { href: "/shopping-list", label: "買い物リスト" },
  { href: "/history", label: "購入履歴" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 sm:gap-4 text-sm overflow-x-auto -mx-1">
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap px-2 py-2 rounded-md transition-colors ${
              isActive
                ? "text-blue-700 bg-blue-50 font-medium"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
