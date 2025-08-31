import type { Express } from "express";
import { createServer, type Server } from "http";
import { pgStorage as storage } from "./pg-storage";
import { insertGraphSchema, insertAlgorithmRunSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Graph routes
  app.get("/api/graphs", async (req, res) => {
    try {
      const graphs = await storage.getAllGraphs();
      res.json(graphs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch graphs" });
    }
  });

  app.get("/api/graphs/:id", async (req, res) => {
    try {
      const graph = await storage.getGraph(req.params.id);
      if (!graph) {
        return res.status(404).json({ message: "Graph not found" });
      }
      res.json(graph);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch graph" });
    }
  });

  app.post("/api/graphs", async (req, res) => {
    try {
      const validatedData = insertGraphSchema.parse(req.body);
      const graph = await storage.createGraph(validatedData);
      res.status(201).json(graph);
    } catch (error) {
      res.status(400).json({ message: "Invalid graph data" });
    }
  });

  app.put("/api/graphs/:id", async (req, res) => {
    try {
      const validatedData = insertGraphSchema.partial().parse(req.body);
      const graph = await storage.updateGraph(req.params.id, validatedData);
      if (!graph) {
        return res.status(404).json({ message: "Graph not found" });
      }
      res.json(graph);
    } catch (error) {
      res.status(400).json({ message: "Invalid graph data" });
    }
  });

  app.delete("/api/graphs/:id", async (req, res) => {
    try {
      const success = await storage.deleteGraph(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Graph not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete graph" });
    }
  });

  // Algorithm routes
  app.post("/api/algorithms/run", async (req, res) => {
    try {
      const validatedData = insertAlgorithmRunSchema.parse(req.body);
      const run = await storage.createAlgorithmRun(validatedData);
      res.status(201).json(run);
    } catch (error) {
      res.status(400).json({ message: "Invalid algorithm run data" });
    }
  });

  app.get("/api/algorithms/graph/:graphId", async (req, res) => {
    try {
      const runs = await storage.getAlgorithmRunsByGraph(req.params.graphId);
      res.json(runs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch algorithm runs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
