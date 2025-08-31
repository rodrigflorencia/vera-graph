import { type Graph, type InsertGraph, type AlgorithmRun, type InsertAlgorithmRun, type GraphNode, type GraphEdge, type AlgorithmStep, type AlgorithmResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Graph operations
  createGraph(graph: InsertGraph): Promise<Graph>;
  getGraph(id: string): Promise<Graph | undefined>;
  getAllGraphs(): Promise<Graph[]>;
  updateGraph(id: string, graph: Partial<InsertGraph>): Promise<Graph | undefined>;
  deleteGraph(id: string): Promise<boolean>;
  
  // Algorithm operations
  createAlgorithmRun(run: InsertAlgorithmRun): Promise<AlgorithmRun>;
  getAlgorithmRun(id: string): Promise<AlgorithmRun | undefined>;
  getAlgorithmRunsByGraph(graphId: string): Promise<AlgorithmRun[]>;
}

export class MemStorage implements IStorage {
  private graphs: Map<string, Graph>;
  private algorithmRuns: Map<string, AlgorithmRun>;

  constructor() {
    this.graphs = new Map();
    this.algorithmRuns = new Map();
    
    // Initialize with a sample graph
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // This is just for in-memory storage, will be replaced by PostgreSQL
    const nodes: GraphNode[] = [
      { id: '1', label: 'Node 1', x: 100, y: 100 },
      { id: '2', label: 'Node 2', x: 200, y: 200 },
      { id: '3', label: 'Node 3', x: 300, y: 100 },
    ] as const;

    const edges: GraphEdge[] = [
      { id: '1', source: '1', target: '2' },
      { id: '2', source: '2', target: '3' },
    ] as const;

    this.graphs.set('sample', {
      id: 'sample',
      name: 'Sample Graph',
      isDirected: false,
      isWeighted: false,
      nodes: [...nodes],
      edges: [...edges],
    });
  }

  async createGraph(insertGraph: InsertGraph): Promise<Graph> {
    const id = randomUUID();
    const nodes = Array.isArray(insertGraph.nodes) 
      ? insertGraph.nodes.map((n: any) => ({
          id: String(n.id),
          label: String(n.label || ''),
          x: Number(n.x || 0),
          y: Number(n.y || 0),
          ...(n.visited !== undefined && { visited: Boolean(n.visited) }),
          ...(n.distance !== undefined && { distance: Number(n.distance) })
        }))
      : [];

    const edges = Array.isArray(insertGraph.edges)
      ? insertGraph.edges.map((e: any) => ({
          id: String(e.id),
          source: String(e.source),
          target: String(e.target),
          ...(e.weight !== undefined && { weight: Number(e.weight) }),
          ...(e.visited !== undefined && { visited: Boolean(e.visited) })
        }))
      : [];

    const graph: Graph = { 
      id,
      name: String(insertGraph.name),
      isDirected: Boolean(insertGraph.isDirected ?? false),
      isWeighted: Boolean(insertGraph.isWeighted ?? false),
      nodes,
      edges
    };
    
    this.graphs.set(id, graph);
    return graph;
  }

  async getGraph(id: string): Promise<Graph | undefined> {
    return this.graphs.get(id);
  }

  async getAllGraphs(): Promise<Graph[]> {
    return Array.from(this.graphs.values());
  }

  async updateGraph(id: string, updates: Partial<InsertGraph>): Promise<Graph | undefined> {
    const existingGraph = this.graphs.get(id);
    if (!existingGraph) return undefined;
    
    const nodes = updates.nodes !== undefined
      ? Array.isArray(updates.nodes)
        ? updates.nodes.map((n: any) => ({
            id: String(n.id),
            label: String(n.label || ''),
            x: Number(n.x || 0),
            y: Number(n.y || 0),
            ...(n.visited !== undefined && { visited: Boolean(n.visited) }),
            ...(n.distance !== undefined && { distance: Number(n.distance) })
          }))
        : []
      : existingGraph.nodes;

    const edges = updates.edges !== undefined
      ? Array.isArray(updates.edges)
        ? updates.edges.map((e: any) => ({
            id: String(e.id),
            source: String(e.source),
            target: String(e.target),
            ...(e.weight !== undefined && { weight: Number(e.weight) }),
            ...(e.visited !== undefined && { visited: Boolean(e.visited) })
          }))
        : []
      : existingGraph.edges;
    
    const updatedGraph: Graph = { 
      ...existingGraph,
      ...(updates.name !== undefined && { name: String(updates.name) }),
      isDirected: updates.isDirected !== undefined ? Boolean(updates.isDirected) : existingGraph.isDirected,
      isWeighted: updates.isWeighted !== undefined ? Boolean(updates.isWeighted) : existingGraph.isWeighted,
      nodes,
      edges
    };
    
    this.graphs.set(id, updatedGraph);
    return updatedGraph;
  }

  async deleteGraph(id: string): Promise<boolean> {
    return this.graphs.delete(id);
  }

  async createAlgorithmRun(insertRun: InsertAlgorithmRun): Promise<AlgorithmRun> {
    const id = randomUUID();
    
    const steps = Array.isArray(insertRun.steps)
      ? insertRun.steps.map((step: any) => ({
          stepNumber: Number(step.stepNumber || 0),
          description: String(step.description || ''),
          visitedNodes: Array.isArray(step.visitedNodes) 
            ? step.visitedNodes.map(String) 
            : [],
          ...(step.currentNode && { currentNode: String(step.currentNode) }),
          ...(step.queue && { 
            queue: Array.isArray(step.queue) ? step.queue.map(String) : [] 
          }),
          ...(step.stack && { 
            stack: Array.isArray(step.stack) ? step.stack.map(String) : [] 
          }),
          ...(step.distances && { 
            distances: typeof step.distances === 'object' ? step.distances : {} 
          }),
          ...(step.previous && { 
            previous: typeof step.previous === 'object' ? step.previous : {} 
          })
        }))
      : [];

    const result = insertRun.result
      ? {
          success: Boolean(insertRun.result.success),
          ...(insertRun.result.path && { 
            path: Array.isArray(insertRun.result.path) 
              ? insertRun.result.path.map(String) 
              : [] 
          }),
          ...(insertRun.result.distance !== undefined && { 
            distance: Number(insertRun.result.distance) 
          }),
          ...(insertRun.result.spanningTree && { 
            spanningTree: Array.isArray(insertRun.result.spanningTree)
              ? insertRun.result.spanningTree.map((e: any) => ({
                  id: String(e.id || ''),
                  source: String(e.source || ''),
                  target: String(e.target || ''),
                  ...(e.weight !== undefined && { weight: Number(e.weight) }),
                  ...(e.visited !== undefined && { visited: Boolean(e.visited) })
                }))
              : []
          }),
          ...(insertRun.result.cost !== undefined && { 
            cost: Number(insertRun.result.cost) 
          })
        }
      : null;

    const run: AlgorithmRun = { 
      id,
      graphId: String(insertRun.graphId),
      algorithm: String(insertRun.algorithm),
      startNode: insertRun.startNode ? String(insertRun.startNode) : null,
      endNode: insertRun.endNode ? String(insertRun.endNode) : null,
      steps,
      result
    };
    
    this.algorithmRuns.set(id, run);
    return run;
  }

  async getAlgorithmRun(id: string): Promise<AlgorithmRun | undefined> {
    return this.algorithmRuns.get(id);
  }

  async getAlgorithmRunsByGraph(graphId: string): Promise<AlgorithmRun[]> {
    return Array.from(this.algorithmRuns.values()).filter(run => run.graphId === graphId);
  }
}

export const storage = new MemStorage();
