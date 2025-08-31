import { GraphNode, GraphEdge } from "@shared/schema";

export function generateNodeId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function generateEdgeId(source: string, target: string): string {
  return `${source}-${target}`;
}

export function createNode(label: string, x: number, y: number): GraphNode {
  return {
    id: generateNodeId(),
    label,
    x,
    y,
  };
}

export function createEdge(source: string, target: string, weight?: number): GraphEdge {
  return {
    id: generateEdgeId(source, target),
    source,
    target,
    weight,
  };
}

export function getNodePosition(container: HTMLElement, event: MouseEvent): { x: number; y: number } {
  const rect = container.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

export function findNodeAt(nodes: readonly GraphNode[], x: number, y: number, radius: number = 25): GraphNode | null {
  return nodes.find(node => {
    const distance = Math.sqrt(Math.pow(node.x - x, 2) + Math.pow(node.y - y, 2));
    return distance <= radius;
  }) || null;
}

export function areNodesConnected(edges: readonly GraphEdge[], sourceId: string, targetId: string): boolean {
  return edges.some(edge => 
    (edge.source === sourceId && edge.target === targetId) ||
    (edge.source === targetId && edge.target === sourceId)
  );
}

interface Neighbor {
  nodeId: string;
  weight?: number;
}

export function getAdjacencyList(nodes: readonly GraphNode[], edges: readonly GraphEdge[], isDirected: boolean = false, isWeighted: boolean = false): Record<string, Neighbor[]> {
  const adjacencyList: Record<string, Neighbor[]> = {};
  
  // Initialize adjacency list with empty arrays for each node
  nodes.forEach(node => {
    adjacencyList[node.id] = [];
  });
  
  // Add edges to the adjacency list
  edges.forEach(edge => {
    // Add edge from source to target
    if (adjacencyList[edge.source]) {
      adjacencyList[edge.source].push({
        nodeId: edge.target,
        ...(isWeighted && { weight: edge.weight || 1 })
      });
    }
    
    // If the graph is undirected, add the reverse edge
    if (!isDirected && adjacencyList[edge.target]) {
      adjacencyList[edge.target].push({
        nodeId: edge.source,
        ...(isWeighted && { weight: edge.weight || 1 })
      });
    }
  });
  
  return adjacencyList;
}

export function getAdjacencyMatrix(nodes: readonly GraphNode[], edges: readonly GraphEdge[]): number[][] {
  const nodeIds = nodes.map(node => node.id);
  const matrix = Array(nodes.length).fill(0).map(() => Array(nodes.length).fill(0));
  
  edges.forEach(edge => {
    const sourceIndex = nodeIds.indexOf(edge.source);
    const targetIndex = nodeIds.indexOf(edge.target);
    
    if (sourceIndex !== -1 && targetIndex !== -1) {
      matrix[sourceIndex][targetIndex] = edge.weight || 1;
      matrix[targetIndex][sourceIndex] = edge.weight || 1; // Undirected graph
    }
  });
  
  return matrix;
}
