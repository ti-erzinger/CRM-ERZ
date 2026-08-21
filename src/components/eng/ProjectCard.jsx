import React from "react";
import { Link } from "react-router-dom";
import { Calendar, User, ArrowRight } from "lucide-react";
import { PROJECT_STATUS, formatDate } from "@/lib/constants";
import { Badge } from "@/components/shared";

export default function ProjectCard({ project }) {
  const p = project;
  const hasDates = p.start_date || p.due_date;

  return (
    <Link
      to={`/engenharia/projeto/${p.id}`}
      className="group flex flex-col rounded-lg border border-border bg-card hover:shadow-md hover:border-primary/30 transition-all overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Badge item={p.status} list={PROJECT_STATUS} />
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>

      {/* Body */}
      <div className="px-4 pb-3">
        <h3 className="font-bold text-foreground leading-snug line-clamp-2">
          {p.title}
        </h3>
        {p.company_name && (
          <p className="text-sm text-muted-foreground mt-1 truncate">
            {p.company_name}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-border/60 px-4 py-3 space-y-1.5">
        {p.manager && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{p.manager}</span>
          </div>
        )}
        {hasDates && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {formatDate(p.start_date)} → {formatDate(p.due_date)}
            </span>
          </div>
        )}
        {p.progress != null && p.progress > 0 && (
          <div className="pt-1.5">
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${p.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}