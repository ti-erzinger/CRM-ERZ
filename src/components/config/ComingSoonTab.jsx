import React from "react";

export default function ComingSoonTab({ title, description, icon: Icon, badge }) {
  return (
    <div>
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2.5">
          {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
          {title}
          {badge && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
              {badge}
            </span>
          )}
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      </div>
      <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
        {Icon && (
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Icon className="w-7 h-7" />
          </div>
        )}
        <p className="font-semibold text-foreground">Em breve</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
          Esta seção será disponibilizada nas próximas atualizações do NexusHub.
        </p>
      </div>
    </div>
  );
}