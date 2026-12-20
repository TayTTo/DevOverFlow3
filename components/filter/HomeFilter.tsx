import { useNavigate, useSearch } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

const filters = [
  { name: "React", value: "react" },
  { name: "Javascript", value: "javascript" },
  /* { name: "Newest", value: "newest" },
  { name: "Popular", value: "popular" },
  { name: "Unanswered", value: "unanswered" },
  { name: "Recomended", value: "recomended" }, */
];

const HomeFilter = () => {
  const navigate = useNavigate();
  // The URL is the single source of truth, so there's no useState copy to keep in sync.
  const active = useSearch({ strict: false, select: (search) => search.filter ?? "" });

  const handleFilterClick = (filter: string) => {
    navigate({
      to: ".",
      // Clicking the active filter again removes it.
      search: (prev) => ({ ...prev, filter: filter === active ? undefined : filter }),
      resetScroll: false,
    });
  };

  return (
    <div className="mt-10 flex-wrap sm:flex gap-3 hidden">
      {filters.map((filter) => (
        <Button
          key={filter.value}
          onClick={() => handleFilterClick(filter.value)}
          className={cn(
            "body-medium py-3 px-6 rounded-2 shadow-none capitalize",
            active === filter.value
              ? "bg-primary-100 dark:bg-dark-400 primary-text-gradient"
              : "background-light800_dark300 text-light-500",
          )}
        >
          {filter.name}
        </Button>
      ))}
    </div>
  );
};

export default HomeFilter;
