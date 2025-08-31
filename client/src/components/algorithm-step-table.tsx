import React from 'react';
import { AlgorithmStep, GraphNode } from "@shared/schema";



const getIdToLabelMap = (nodes: GraphNode[]): Record<string, string> => {
  return nodes.reduce((acc, node) => {
    acc[node.id] = node.label || node.id;
    return acc;
  }, {} as Record<string, string>);
};

const mapIdsToLabels = (ids: string[] | undefined, idToLabel: Record<string, string>): string => {
    return ids?.map(id => idToLabel[id] || id).join(', ') || '-';  
};
export const AlgorithmStepTable: React.FC<AlgorithmStepTableProps> = ({
  steps,
  currentStep,
  onStepClick,
  nodes,
}) => {
  const idToLabel = getIdToLabelMap(nodes);
  if (steps.length === 0) return null;

  return (
    <div className="mt-4 overflow-x-auto">
      <h3 className="text-lg font-semibold mb-2">Algorithm Steps</h3>
      <table className="min-w-full bg-white border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 border-b">Step</th>
            <th className="py-2 px-4 border-b">Current Nodes</th>
            <th className="py-2 px-4 border-b">Visited Nodes</th>
            <th className="py-2 px-4 border-b">Highlighted Edges</th>
            <th className="py-2 px-4 border-b">Distances</th>
            <th className="py-2 px-4 border-b">Predecessors</th>
            <th className="py-2 px-4 border-b">Edge Types</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step, index) => (
            <tr 
              key={step.stepNumber} 
              className={`cursor-pointer hover:bg-gray-50 ${currentStep === index ? 'bg-blue-50' : ''}`}
              onClick={() => onStepClick(index)}
            >
              <td className="py-2 px-4 border-b text-center">{index + 1}</td>
              <td className="py-2 px-4 border-b">
                {mapIdsToLabels(step.currentNode ? [step.currentNode] : [], idToLabel)}
              </td>
              <td className="py-2 px-4 border-b">
                {mapIdsToLabels(step.visitedNodes, idToLabel)}
              </td>
              <td className="py-2 px-4 border-b">
                {'('.concat(step.highlightedEdgeIds?.toString().split('-')?.map(id => idToLabel[id] || id).join(', ') || ' ').concat(')')}
              
              </td>
              <td className="py-2 px-4 border-b">
                {step.dataStructures?.distances ? Object.entries(step.dataStructures.distances)
                  .map(([nodeId, dist]) => `${idToLabel[nodeId] || nodeId}:${dist}`)
                  .join(', ') : '-'}
              </td>
              <td className="py-2 px-4 border-b">
                {(() => {
                  const preds = step.dataStructures?.predecessors || step.dataStructures?.previous;
                  if (!preds) return '∅';
                  
                  return Object.entries(preds as Record<string, string | null>)
                    .filter(([_, pred]) => pred !== null)
                    .map(([nodeId, predId]) => {
                      const nodeLabel = idToLabel[nodeId] || nodeId;
                      const predLabel = predId ? (idToLabel[predId] || predId) : '';
                      return `${nodeLabel}←${predLabel}`;
                    })
                    .join(', ') || '∅';
                })()}
              </td>
              <td className="py-2 px-4 border-b">
                {step.variables?.edgeTypes ? Object.entries(step.variables.edgeTypes)
                  .map(([edge, type]) => `${edge}:${type}`)
                  .join(', ') : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
