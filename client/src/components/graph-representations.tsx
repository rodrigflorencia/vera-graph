import { GraphNode, GraphEdge } from "@shared/schema";
import { getAdjacencyList, getAdjacencyMatrix } from "@/lib/graph-utils";

interface Neighbor {
  nodeId: string;
  weight?: number;
}

interface GraphRepresentationsProps {
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly isDirected: boolean;
  readonly isWeighted?: boolean;
}

export default function GraphRepresentations({ nodes, edges, isDirected, isWeighted = false }: GraphRepresentationsProps) {
  const adjacencyList = getAdjacencyList(nodes, edges, isDirected, isWeighted);
  const adjacencyMatrix = getAdjacencyMatrix(nodes, edges);

  if (nodes.length === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <h3 className="text-sm font-medium text-slate-700 mb-3">Adjacency Matrix</h3>
          <p className="text-slate-500 text-sm text-center py-6">
            Add vertices to see the adjacency matrix representation.
          </p>
        </div>
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <h3 className="text-sm font-medium text-slate-700 mb-3">Adjacency List</h3>
          <p className="text-slate-500 text-sm text-center py-6">
            Add vertices to see the adjacency list representation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium text-slate-700">Adjacency Matrix</h3>
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
            {isDirected ? 'Directed Graph' : 'Undirected Graph'}
            {isDirected ? ' (Not Symmetric)' : ' (Symmetric)'}
          </span>
        </div>
        <div className="overflow-x-auto rounded border border-slate-200 bg-white" data-testid="adjacency-matrix">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-2 text-center font-medium text-slate-600 w-8">#</th>
                {nodes.map((node) => (
                  <th key={node.id} className="p-2 text-center font-medium text-slate-600 w-8">
                    {node.label || `N${node.id.slice(0, 3)}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {nodes.map((rowNode, rowIndex) => {
                const rowLabel = rowNode.label || `N${rowNode.id.slice(0, 3)}`;
                return (
                  <tr key={rowNode.id} className="border-b border-slate-100">
                    <td className="p-2 text-center font-medium text-slate-600 bg-slate-50">
                      {rowLabel}
                    </td>
                    {nodes.map((colNode, colIndex) => {
                      const value = adjacencyMatrix[rowIndex][colIndex];
                      const hasConnection = value > 0;
                      const getDisplayValue = (val: number, weighted: boolean): number => {
                        if (!hasConnection) return 0;
                        return weighted ? val : 1;
                      };
                      const displayValue = getDisplayValue(value, isWeighted);
                      
                      return (
                        <td
                          key={colNode.id}
                          className={`p-2 text-center border border-slate-100 ${
                            hasConnection 
                              ? 'bg-blue-50 font-semibold text-blue-600' 
                              : 'text-slate-400'
                          }`}
                          data-testid={`matrix-cell-${rowIndex}-${colIndex}`}
                        >
                          {displayValue}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex justify-between items-center">
          <p className="text-xs text-slate-500">
            {isWeighted ? 'Values show edge weights' : '1 = edge exists, 0 = no edge'}
          </p>
          <p className="text-xs text-slate-500">
            Space Complexity: O(V²)
          </p>
        </div>
      </div>
      
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
        <h3 className="text-sm font-medium text-slate-700 mb-3">Adjacency List</h3>
        <div className="space-y-3" data-testid="adjacency-list">
          {Object.entries(adjacencyList).map(([nodeId, neighbors]) => {
            const node = nodes.find(n => n.id === nodeId);
            if (!node) return null;
            
            const neighborList = neighbors;
            
            return (
              <div key={nodeId} className="flex items-start">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                  {node.label}
                </div>
                <div className="ml-2 flex-1">
                  <div className="flex flex-wrap gap-1">
                    {neighborList.length === 0 ? (
                      <span className="text-slate-400 text-sm">No connections</span>
                    ) : (
                      (neighborList as Neighbor[]).map((neighbor, index) => {
                        const neighborNode = nodes.find(n => n.id === neighbor.nodeId);
                        if (!neighborNode) return null;
                        
                        return (
                          <div 
                            key={`${nodeId}-${neighbor.nodeId}-${index}`}
                            className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full flex items-center gap-1"
                          >
                            <span>{neighborNode.label}</span>
                            {isWeighted && neighbor.weight !== undefined && (
                              <span className="text-blue-400 font-medium">
                                ({neighbor.weight})
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
              </div></div>
            );
        
        })}
          
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Space Complexity: O(V + E)
        </p>
      
     </div></div>
  );
}
