import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const graphs = pgTable("graphs", {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    name: text("name").notNull(),
    isDirected: boolean("is_directed").notNull().default(false),
    isWeighted: boolean("is_weighted").notNull().default(false),
    nodes: json("nodes").$type<GraphNode[]>().notNull().default([]),
    edges: json("edges").$type<GraphEdge[]>().notNull().default([]),
});

export const algorithmRuns = pgTable("algorithm_runs", {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    graphId: varchar("graph_id").notNull(),
    algorithm: text("algorithm").notNull(),
    startNode: text("start_node"),
    endNode: text("end_node"),
    steps: json("steps").$type<AlgorithmStep[]>().notNull().default([]),
    result: json("result").$type<AlgorithmResult>(),
});

export interface GraphNode {
    id: string;
    label: string;
    x: number;
    y: number;
    visited?: boolean;
    distance?: number;
}

export enum EdgeType {
    TREE = 'TREE',    // Discovery edge in DFS tree
    BACK = 'BACK',    // Back edge to ancestor in DFS tree
    FORWARD = 'FORWARD', // Forward edge to descendant in DFS tree (directed only)
    CROSS = 'CROSS',   // Cross edge between different branches (directed only)
    UNCLASSIFIED = 'UNCLASSIFIED'
}


export interface GraphEdge {
    id: string;
    source: string;
    target: string;
    weight?: number;
    visited?: boolean;
    type?: EdgeType;
}

export interface AlgorithmStep {
    stepNumber: number;
    description: string;
    code?: string;
    lineNumber?: number;
    pseudocodeLines?: number[]; // Line numbers of pseudocode that are active in this step
    highlightedNodeIds?: string[];
    highlightedEdgeIds?: string[];
    visitedNodes: string[];
    currentNodes?: string[];
    currentNode?: string;
    distances?: Record<string, number>;
    predecessors?: Record<string, string | null>;
    edgeTypes?: Record<string, EdgeType>;
    components?: Record<string, number>; // nodeId -> componentId
    hasCycle?: boolean;
    stack?: string[];
    lowLink?: Record<string, number>;
    onStack?: string[];
    variables?: Record<string, any>;
    dataStructures?: {
        queue?: string[];
        stack?: string[];
        distances?: Record<string, number>;
        previous?: Record<string, string | null>;
        [key: string]: any;
    };
}

export interface AlgorithmResult {
    path?: string[];
    distance?: number;
    spanningTree?: GraphEdge[];
    cost?: number;
    success: boolean;
}

export const insertGraphSchema = createInsertSchema(graphs).omit({
    id: true,
});

export const insertAlgorithmRunSchema = createInsertSchema(algorithmRuns).omit({
    id: true,
});

export type InsertGraph = z.infer<typeof insertGraphSchema>;
export type Graph = typeof graphs.$inferSelect;
export type InsertAlgorithmRun = z.infer<typeof insertAlgorithmRunSchema>;
export type AlgorithmRun = typeof algorithmRuns.$inferSelect;
