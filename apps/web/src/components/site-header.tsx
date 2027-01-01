import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { meQuery } from "@/api/queries";

export const SiteHeader = () => {
  const { data: me } = useQuery(meQuery);

  return (
    <header className="border-b border-[#eadfd2] bg-[#fff8f0]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-2xl font-bold text-[#7a3e2d]">
          Douceur
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-[#5f4a3f]">
          <Link to="/recipes" className="hover:text-[#b85c38]">
            Recettes
          </Link>
          <Link to="/favorites" className="hover:text-[#b85c38]">
            Favoris
          </Link>
          <Link to="/shopping-list" className="hover:text-[#b85c38]">
            Courses
          </Link>
          {me?.is_admin ? (
            <Link to="/admin" className="hover:text-[#b85c38]">
              Admin
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
};
