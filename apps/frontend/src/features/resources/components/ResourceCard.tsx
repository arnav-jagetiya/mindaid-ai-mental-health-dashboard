import React from "react";
import { ExternalLink, Clock, AlertCircle, Phone, Info } from "lucide-react";
import { Resource } from "@/features/resources/types/resource";

interface ResourceCardProps {
  resource: Resource;
  onClick: (resource: Resource) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource, onClick }) => {
  const isHelpline = resource.content_type === "HELPLINE";
  const isCrisis = isHelpline; 
  
  return (
    <div 
      onClick={() => onClick(resource)}
      className={`group cursor-pointer rounded-[2rem] transition-all duration-300 flex flex-col md:flex-row gap-4 md:gap-6 p-6 md:p-8 ${isCrisis ? "bg-danger/5 border border-danger/20 hover:bg-danger/10 hover:border-danger/30 shadow-sm" : "bg-surface border border-border/40 hover:bg-surface-elevated hover:shadow-md"}`}
    >
      <div className="flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          {isCrisis && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-danger/10 text-danger">
              <AlertCircle className="w-3.5 h-3.5" />
              Immediate Support
            </span>
          )}
          {resource.category && !isCrisis && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-text-secondary bg-surface-subtle border border-border/40">
              {resource.category.display_name}
            </span>
          )}
          {resource.is_featured && !isCrisis && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-warning bg-warning/10 border border-warning/20">
              Featured
            </span>
          )}
        </div>

        <h3 className={`font-bold tracking-tight leading-tight ${isCrisis ? "text-xl md:text-2xl text-danger group-hover:text-danger-hover transition-colors" : "text-xl md:text-2xl text-text-primary group-hover:text-accent transition-colors"}`}>
          {resource.title}
        </h3>
        
        <p className={`font-medium line-clamp-3 leading-relaxed break-words ${isCrisis ? "text-text-secondary text-sm md:text-base" : "text-text-secondary text-sm md:text-base"}`}>
          {resource.description}
        </p>

        {resource.estimated_read_time_minutes && !isHelpline && (
          <div className="flex items-center text-xs font-bold uppercase tracking-widest text-text-muted mt-2">
            <Clock className="w-3.5 h-3.5 mr-1.5 opacity-70" />
            {resource.estimated_read_time_minutes} min read
          </div>
        )}
      </div>
      
      <div className="flex shrink-0 items-center justify-start md:justify-center">
        {resource.url && isHelpline ? (
          <div className="flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all bg-danger text-white shadow-md hover:bg-danger-hover hover:scale-105 w-full md:w-auto">
            Contact Support
            <Phone className="w-4 h-4 text-current opacity-80" />
          </div>
        ) : resource.url ? (
          <div className="flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all bg-surface-subtle hover:bg-surface border border-border/60 text-text-primary hover:scale-105 shadow-sm w-full md:w-auto">
            Open Resource
            <ExternalLink className="w-4 h-4 text-current opacity-80" />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all bg-accent/10 hover:bg-accent/20 text-accent hover:scale-105 shadow-sm w-full md:w-auto">
            View Details
            <Info className="w-4 h-4 text-current opacity-80" />
          </div>
        )}
      </div>
    </div>
  );
};
