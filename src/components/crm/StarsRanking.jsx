import React, { useState } from "react";
import { Star } from "lucide-react";

export default function StarsRanking({ value = 0, onChange, size = 16 }) {
  const [hover, setHover] = useState(null);
  const display = hover ?? value;

  return (
    <div className="inline-flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const filled = i < display;
        return (
          <button
            key={i}
            type="button"
            disabled={!onChange}
            onMouseEnter={() => onChange && setHover(i + 1)}
            onMouseLeave={() => onChange && setHover(null)}
            onClick={() => onChange && onChange(i + 1 === value ? 0 : i + 1)}
            className={onChange ? "cursor-pointer" : "cursor-default"}
            aria-label={`${i + 1} estrelas`}
          >
            <Star
              style={{ width: size, height: size }}
              className={filled ? "fill-amber-400 text-amber-400" : "fill-none text-muted-foreground/40"}
            />
          </button>
        );
      })}
    </div>
  );
}