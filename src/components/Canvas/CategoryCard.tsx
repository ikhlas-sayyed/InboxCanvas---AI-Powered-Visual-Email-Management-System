import React from "react";
import { motion } from "framer-motion";
import { Category } from "../../types";

interface Props {
  category: Category;
  count: number;
  unread: number;
  onClick?: (cat: Category) => void;
}

const urgencyColor: Record<Category["urgency"], string> = {
  high: "border-red-500",
  medium: "border-yellow-500",
  low: "border-green-500",
  none: "border-gray-300",
};

export const CategoryCard: React.FC<Props> = ({ category, count, unread, onClick }) => {
  const sizeClass = category.urgency === "high" ? "scale-[1.1]" : "";
  const opacityClass = count === 0 ? "opacity-50" : "";
  const unreadPct = count ? Math.round((unread / count) * 100) : 0;
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
      className={`w-[250px] h-[300px] ${sizeClass} ${opacityClass} bg-white border-2 ${urgencyColor[category.urgency]} rounded-xl p-3 cursor-grab select-none`}
      onClick={() => onClick?.(category)}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-xl">{category.icon}</div>
        <div className="text-xs text-gray-500">{unread} unread</div>
      </div>
      <div className="font-semibold leading-tight line-clamp-2">{category.name} ({count})</div>
      <div className="mt-2 h-2 bg-gray-100 rounded">
        <div className="h-2 bg-brand rounded" style={{ width: `${unreadPct}%` }} />
      </div>
      <div className="mt-2 text-xs text-gray-500">Unread {unreadPct}%</div>
      <div className="mt-3 text-sm text-gray-700 line-clamp-4">
        {category.description}
      </div>
      <div className="mt-auto text-xs text-gray-400">Last: 2 mins ago</div>
    </motion.div>
  );
};

export default CategoryCard;


