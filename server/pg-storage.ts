import { eq } from 'drizzle-orm';
import { db } from './db';
import { graphs, algorithmRuns } from '../shared/schema';
import type { IStorage } from './storage';
import type { Graph, InsertGraph, AlgorithmRun, InsertAlgorithmRun, GraphNode, AlgorithmStep, GraphEdge, AlgorithmResult } from '@shared/schema';

// Funciones de ayuda para asegurar los tipos correctos
function ensureGraphNodes(nodes: unknown): GraphNode[] {
  if (!Array.isArray(nodes)) return [];
  return nodes.map(node => {
    const n = node as Record<string, unknown>;
    return {
      id: String(n?.id || ''),
      label: String(n?.label || ''),
      x: Number(n?.x || 0),
      y: Number(n?.y || 0),
      ...(n?.visited !== undefined && { visited: Boolean(n.visited) }),
      ...(n?.distance !== undefined && { distance: Number(n.distance) })
    };
  });
}

function ensureGraphEdges(edges: unknown): GraphEdge[] {
  if (!Array.isArray(edges)) return [];
  return edges.map(edge => {
    const e = edge as Record<string, unknown>;
    return {
      id: String(e?.id || ''),
      source: String(e?.source || ''),
      target: String(e?.target || ''),
      ...(e?.weight !== undefined && { weight: Number(e.weight) }),
      ...(e?.visited !== undefined && { visited: Boolean(e.visited) })
    };
  });
}

function ensureAlgorithmSteps(steps: unknown): AlgorithmStep[] {
  if (!Array.isArray(steps)) return [];
  return steps.map(step => {
    const s = step as Record<string, unknown>;
    return {
      stepNumber: Number(s?.stepNumber || 0),
      description: String(s?.description || ''),
      visitedNodes: Array.isArray(s?.visitedNodes) 
        ? (s.visitedNodes as any[]).map(String) 
       : [],
      ...(s?.currentNode && { currentNode: String(s.currentNode) }),
      ...(s?.queue && { queue: (s.queue as any[]).map(String) }),
      ...(s?.stack && { stack: (s.stack as any[]).map(String) }),
      ...(s?.distances && { distances: s.distances as Record<string, number> }),
      ...(s?.previous && { previous: s.previous as Record<string, string> })
    };
  });
}

function ensureAlgorithmResult(result: unknown): AlgorithmResult | null {
  if (!result) return null;
  const r = result as Record<string, unknown>;
  return {
    success: Boolean(r?.success),
    ...(r?.path && { path: r.path as string[] }),
    ...(r?.distance !== undefined && { distance: Number(r.distance) }),
    ...(r?.spanningTree && { 
      spanningTree: ensureGraphEdges(r.spanningTree as any[]) 
    }),
    ...(r?.cost !== undefined && { cost: Number(r.cost) })
  };
}

export class PGStorage implements IStorage {
  // Graph operations
  async createGraph(graph: InsertGraph): Promise<Graph> {
    const graphData = {
      ...graph,
      nodes: ensureGraphNodes(graph.nodes),
      edges: ensureGraphEdges(graph.edges)
    };
    const [newGraph] = await db.insert(graphs).values(graphData as any).returning();
    return newGraph;
  }

  async getGraph(id: string): Promise<Graph | undefined> {
    const [graph] = await db.select().from(graphs).where(eq(graphs.id, id));
    if (!graph) return undefined;
    
    return {
      ...graph,
      nodes: ensureGraphNodes(graph.nodes),
      edges: ensureGraphEdges(graph.edges)
    };
  }

  async getAllGraphs(): Promise<Graph[]> {
    const allGraphs = await db.select().from(graphs);
    return allGraphs.map(graph => ({
      ...graph,
      nodes: ensureGraphNodes(graph.nodes),
      edges: ensureGraphEdges(graph.edges)
    }));
  }

  async updateGraph(id: string, updates: Partial<InsertGraph>): Promise<Graph | undefined> {
    const updateData: Record<string, any> = { ...updates };
    
    if (updates.nodes) {
      updateData.nodes = ensureGraphNodes(updates.nodes);
    }
    if (updates.edges) {
      updateData.edges = ensureGraphEdges(updates.edges);
    }
    
    const [updatedGraph] = await db
      .update(graphs)
      .set(updateData)
      .where(eq(graphs.id, id))
      .returning();
    return updatedGraph;
  }

  async deleteGraph(id: string): Promise<boolean> {
    const [deleted] = await db.delete(graphs).where(eq(graphs.id, id)).returning({ id: graphs.id });
    return !!deleted;
  }

  // Algorithm operations
  async createAlgorithmRun(run: InsertAlgorithmRun): Promise<AlgorithmRun> {
    const runData = {
      ...run,
      steps: ensureAlgorithmSteps(run.steps),
      result: ensureAlgorithmResult(run.result)
    };
    const [newRun] = await db.insert(algorithmRuns).values(runData as any).returning();
    return newRun;
  }

  async getAlgorithmRun(id: string): Promise<AlgorithmRun | undefined> {
    const [run] = await db.select().from(algorithmRuns).where(eq(algorithmRuns.id, id));
    if (!run) return undefined;
    
    return {
      ...run,
      steps: ensureAlgorithmSteps(run.steps),
      result: ensureAlgorithmResult(run.result)
    };
  }

  async getAlgorithmRunsByGraph(graphId: string): Promise<AlgorithmRun[]> {
    const runs = await db
      .select()
      .from(algorithmRuns)
      .where(eq(algorithmRuns.graphId, graphId))
      .orderBy(algorithmRuns.id);
      
    return runs.map(run => ({
      ...run,
      steps: ensureAlgorithmSteps(run.steps),
      result: ensureAlgorithmResult(run.result)
    }));
  }
}

export const pgStorage = new PGStorage();
