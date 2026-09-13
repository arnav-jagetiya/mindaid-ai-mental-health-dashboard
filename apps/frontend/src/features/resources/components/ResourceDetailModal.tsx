import React from "react";
import { X, Clock, AlertCircle, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Resource } from "@/features/resources/types/resource";

interface ResourceDetailModalProps {
  resource: Resource | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ResourceDetailModal: React.FC<ResourceDetailModalProps> = ({ resource, isOpen, onClose }) => {
  if (!isOpen || !resource) return null;

  const isHelpline = resource.content_type === "HELPLINE";
  const isCrisis = isHelpline; 

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className={`w-full max-w-lg max-h-[85vh] flex flex-col bg-surface rounded-2xl shadow-2xl border overflow-hidden ${
          isCrisis ? "border-danger/30" : "border-border"
        }`}
      >
        <div className={`p-6 overflow-y-auto flex-1 ${isCrisis ? "bg-danger/5" : ""}`}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-wrap gap-2">
              {resource.category && (
                <Badge variant="default" className="font-semibold text-text-secondary bg-surface-subtle hover:bg-surface-elevated">
                  {resource.category.display_name}
                </Badge>
              )}
              <Badge variant={isCrisis ? "danger" : "default"}>{resource.content_type}</Badge>
              {resource.source !== "INTERNAL" && <Badge variant="info">{resource.source}</Badge>}
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 text-text-muted hover:text-text-primary rounded-full hover:bg-surface-subtle transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-2xl font-bold text-text-primary leading-tight mb-4">
            {isCrisis && <AlertCircle className="inline-block w-6 h-6 text-danger mr-2 align-text-bottom" />}
            {resource.title}
          </h2>

          <div className="prose prose-sm dark:prose-invert text-text-secondary max-w-none mb-6">
            <p className="whitespace-pre-wrap">{resource.description}</p>
          </div>

          {resource.estimated_read_time_minutes && !isHelpline && (
            <div className="flex items-center text-sm font-medium text-text-secondary mb-6">
              <Clock className="w-4 h-4 mr-2" />
              {resource.estimated_read_time_minutes} min read
            </div>
          )}

          <div className="pt-4 flex gap-3 border-t border-border">
            {resource.url ? (
              <a 
                href={resource.url} 
                target={isHelpline ? undefined : "_blank"}
                rel={isHelpline ? undefined : "noopener noreferrer"}
                className={`w-full flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                  isCrisis 
                    ? "bg-danger hover:bg-danger-hover text-white shadow-soft" 
                    : "bg-accent hover:bg-accent-hover text-white shadow-soft"
                }`}
              >
                {isHelpline ? `Call ${resource.url.replace("tel:", "")}` : "Open External Resource"}
                <ExternalLink className="w-4 h-4 opacity-70" />
              </a>
            ) : (
              <Button 
                variant="outline" 
                onClick={onClose} 
                className="w-full flex-1"
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

