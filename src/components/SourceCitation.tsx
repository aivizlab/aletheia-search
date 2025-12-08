import { useState } from 'react';
import { Source } from '../types';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

interface SourceCitationProps {
  sources: Source[];
}

export const SourceCitation: React.FC<SourceCitationProps> = ({ sources }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!sources || sources.length === 0) {
    return null;
  }
  
  return (
    <div className="mt-3 text-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 transition-colors"
      >
        <span>Sources ({sources.length})</span>
        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      
      {isExpanded && (
        <div className="mt-2 space-y-2">
          {sources.map((source, index) => (
            <div key={index} className="bg-gray-50 p-2 rounded-md border border-gray-200">
              <h4 className="font-medium text-gray-900">{source.title}</h4>
              {source.snippet && (
                <p className="text-gray-600 text-xs mt-1">{source.snippet}</p>
              )}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-1"
              >
                <ExternalLink size={12} />
                <span className="truncate">{source.url}</span>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};