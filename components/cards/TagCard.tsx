import ROUTES from "@/constansts/routes";
import { getDeviconClassName } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import React from "react";
import { Badge } from "../ui/badge";

interface tagProps {
  _id: string;
  name: string;
  questionsCount?: number;
  showCount?: boolean;
  compact?: boolean;
  remove?: boolean;
  isButton?: boolean;
  handleRemove?: () => void;
}

const TagCard = ({
  _id,
  name,
  questionsCount,
  showCount,
  compact,
  remove,
  isButton,
  handleRemove,
}: tagProps) => {
  const iconClass = getDeviconClassName(name);
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
  }
  const Content = (
    <>
      <Badge className="flex flex-row subtle-medium background-light800_dark300 text-light400_light500 rounded-md border-none px-4 py-2 uppercase">
        <div className="flex-center space-x-2">
          <i className={`${iconClass} text-sm`} />
          <span>{name}</span>
        </div>
        {remove && (
          <img
            src="/icons/close.svg"
            width={12}
            height={12} 
            alt="close icon"
            className="cursor-pointer object-contain invert-0 dark:invert"
            onClick={handleRemove}
          />
        )}
        <div>
        </div>
        {showCount && (
          <p className="small-medium text-dark500_light700">{questionsCount}</p>
        )}
      </Badge>
    </>
  );
  if (compact) {
    return isButton ? (
      <>
        <button onClick={handleClick} className="flex justify-between gap-2">{Content}</button>
      </>
    ) : (
      <Link to={ROUTES.TAGS(_id)} className="flex justify-between gap-2">
        {Content}
      </Link>
    );
  }
};

export default TagCard;
