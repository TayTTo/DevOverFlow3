import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Input } from "../ui/input";

interface searchProps {
  placeholder: string;
  otherClasses: string;
}

const LocalSearch = ({ placeholder, otherClasses }: searchProps) => {
  const navigate = useNavigate();
  // `strict: false` lets a shared component read search params of whatever page it is on.
  const query = useSearch({ strict: false, select: (search) => search.query ?? "" });
  const [searchQuery, setSearchQuery] = useState(query);

  useEffect(() => {
    if (searchQuery === query) return;

    const debounce = setTimeout(() => {
      // Search params are an object, not a string: no formUrlQuery/removeUrlQuery needed.
      // to: "." = stay on this page; `undefined` removes the param from the URL.
      navigate({
        to: ".",
        search: (prev) => ({ ...prev, query: searchQuery || undefined }),
        replace: true,
        resetScroll: false,
      });
    }, 300);

    return () => clearTimeout(debounce);
  }, [searchQuery, query, navigate]);

  return (
    <div className="flex items-center gap-2.5 background-light800_darkgradient rounded-[10px] border-1 p-4 h-[56px] w-full light-border-2">
      <img src={"/icons/search.svg"} alt="Search" width={20} height={20} />
      <Input
        value={searchQuery}
        placeholder={placeholder}
        className={`border-none shadow-none no-focus outline-none ${otherClasses}`}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </div>
  );
};

export default LocalSearch;
