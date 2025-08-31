import React from 'react';
import { PseudocodeLine } from '@/lib/pseudocode';

interface PseudocodePanelProps {
  pseudocode: PseudocodeLine[];
  activeLineNumbers: number[];
  className?: string;
}

export const PseudocodePanel: React.FC<PseudocodePanelProps> = ({
  pseudocode,
  activeLineNumbers = [],
  className = '',
}) => {
  if (!pseudocode || pseudocode.length === 0) {
    return (
      <div className={`bg-gray-50 p-4 rounded-md border border-gray-200 ${className}`}>
        <h3 className="text-lg font-medium mb-3">Pseudocode</h3>
        <p className="text-gray-500 italic">No pseudocode available for this algorithm.</p>
      </div>
    );
  }

  return (
    <div className={`bg-gray-50 p-4 rounded-md border border-gray-200 overflow-auto ${className}`}>
      <h3 className="text-lg font-medium mb-3">Pseudocode</h3>
      <div className="font-mono text-xs space-y-1">
        {pseudocode.map((line) => (
          <div
            key={line.lineNumber}
            className={`flex items-start p-1 rounded ${
              activeLineNumbers.includes(line.lineNumber)
                ? 'bg-blue-100 border-l-4 border-blue-500'
                : ''
            }`}
          >
            <span className="text-gray-400 w-8 flex-shrink-0">{line.lineNumber}</span>
            <span className="whitespace-pre-wrap">{line.content}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PseudocodePanel;
