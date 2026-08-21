import React from "react";
import { Star } from "lucide-react";

export default function StarsInput({ value = 0, onChange, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!onChange}
          onClick={() => onChange && onChange(i === value ? 0 : i)}
          className={onChange ? "cursor-pointer p-0.5" : "cursor-default p-0.5"}
        >
          <Star
            style={{ width: size, height: size }}
            className={i <= value ? "text-amber-400" : "text-slate-300"}
            fill={i <= value ? "#facc15" : "none"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}