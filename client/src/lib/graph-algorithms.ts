import { GraphNode, GraphEdge, AlgorithmStep, EdgeType } from "@shared/schema";

export interface AlgorithmVisualization {
    steps: AlgorithmStep[];
    result: any;
}

export function breadthFirstSearch(
    nodes: readonly GraphNode[],
    edges: readonly GraphEdge[],
    startNodeId: string,
    dirigido?: boolean,
    endNodeId?: string
): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;

    // Track visited nodes, their distances, and predecessors
    const visited = new Set<string>();
    const distances: Record<string, number> = {};
    const predecessors: Record<string, string | null> = {};
    const queue: string[] = [];
    const result: string[] = [];

    // Initialize distances and predecessors (Pseudocode lines 2-4)
    nodes.forEach(node => {
        distances[node.id] = node.id === startNodeId ? 0 : Infinity;
        predecessors[node.id] = null;
    });

    const adjacencyList: Record<string, Array<{ id: string; weight?: number }>> = {};

    // Build adjacency list
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
    });

    edges.forEach(edge => {
        adjacencyList[edge.source].push({ id: edge.target, weight: edge.weight });
        // For undirected graphs, add the reverse edge
        if (!dirigido) {
            adjacencyList[edge.target] = adjacencyList[edge.target] || [];
            adjacencyList[edge.target].push({ id: edge.source, weight: edge.weight });
        }
    });

    // Add initial step (Pseudocode lines 5-8)
    steps.push({
        stepNumber: stepNumber++,
        description: `Starting BFS from node ${startNodeId}`,
        currentNode: startNodeId,
        visitedNodes: [startNodeId],
        highlightedNodeIds: [startNodeId],
        pseudocodeLines: [5, 6, 7, 8],
        dataStructures: {
            queue: [startNodeId],
            distances: { ...distances },
            predecessors: { ...predecessors }
        }
    });

    // Mark the start node as visited and enqueue it (Pseudocode line 8)
    visited.add(startNodeId);
    queue.push(startNodeId);

    // Main BFS loop (Pseudocode line 10)
    while (queue.length > 0) {
        const current = queue.shift()!;  // Pseudocode line 11
        result.push(current);
        
        // Early termination if end node is found
        if (endNodeId && current === endNodeId) {
            steps.push({
                stepNumber: stepNumber++,
                description: `Found target node ${endNodeId}`,
                currentNode: current,
                visitedNodes: [...visited],
                highlightedNodeIds: [current],
                pseudocodeLines: [],
                dataStructures: {
                    queue: [...queue],
                    distances: { ...distances },
                    predecessors: { ...predecessors }
                }
            });
            break;
        }

        // Get neighbors and sort them for consistent ordering (Pseudocode line 12)
        const neighbors = [...(adjacencyList[current] || [])]
            .map(x => x.id)
            .sort((a, b) => a.localeCompare(b));

        for (const neighbor of neighbors) {  // Pseudocode line 12
            if (!visited.has(neighbor)) {  // Pseudocode line 13
                visited.add(neighbor);
                distances[neighbor] = distances[current] + 1;  // Pseudocode line 14
                predecessors[neighbor] = current;  // Pseudocode line 15
                queue.push(neighbor);  // Pseudocode line 16

                // Add step for each node visit (Pseudocode lines 13-16)
                steps.push({
                    stepNumber: stepNumber++,
                    description: `Visiting node ${neighbor} from ${current}`,
                    currentNode: neighbor,
                    visitedNodes: [...visited],
                    highlightedNodeIds: [neighbor],
                    pseudocodeLines: [13, 14, 15, 16],
                    highlightedEdgeIds: edges
                        .filter(e =>
                            (e.source === current && e.target === neighbor) ||
                            (e.target === current && e.source === neighbor)
                        )
                        .map(e => e.id),
                    dataStructures: {
                        queue: [...queue],
                        distances: { ...distances },
                        predecessors: { ...predecessors }
                    }
                });
            }
        }
    }

    // Add final step showing all visited nodes (End of BFS)
    steps.push({
        stepNumber: stepNumber++,
        description: `BFS completed. Visited ${result.length} nodes.`,
        visitedNodes: [...visited],
        pseudocodeLines: [], // No specific line for completion
        dataStructures: {
            queue: [],
            distances: { ...distances },
            predecessors: { ...predecessors }
        }
    });

    return {
        steps,
        result: {
            traversalOrder: result,
            distances,
            predecessors
        }
    };
}
// Extended DFS with edge classification and cycle detection
// In graph-algorithms.ts


export interface ClassifiedEdge extends GraphEdge {
    type: EdgeType;
}

export interface DFSResult {
    steps: AlgorithmStep[];
    classifiedEdges: ClassifiedEdge[];
    distances: Record<string, number>;
    finishTimes: Record<string, number>;
    hasCycle: boolean;
    colors: Record<string, 'WHITE' | 'GRAY' | 'BLACK'>;
    predecessors: Record<string, string | null>;
}

export function depthFirstSearch(
    nodes: readonly GraphNode[],
    edges: readonly GraphEdge[],
    startNodeId: string,
    isDirected: boolean = false,
    endNodeId?: string
): DFSResult {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;
    const classifiedEdges: ClassifiedEdge[] = [];
    const distances: Record<string, number> = {};
    const finishTimes: Record<string, number> = {};
    const colors: Record<string, 'WHITE' | 'GRAY' | 'BLACK'> = {};
    const predecessors: Record<string, string | null> = {};
    const visited = new Set<string>();
    let time = 0;
    let hasCycle = false;

    // Initialize
    nodes.forEach(node => {
        colors[node.id] = 'WHITE';
        distances[node.id] = -1;
        finishTimes[node.id] = -1;
        predecessors[node.id] = null;
    });

    // Build adjacency list
    const adjList: Record<string, string[]> = {};
    nodes.forEach(node => {
        adjList[node.id] = [];
    });

    edges.forEach(edge => {
        adjList[edge.source].push(edge.target);
        if (!isDirected) {
            // For undirected graphs, add reverse edges
            if (!adjList[edge.target]) adjList[edge.target] = [];
            adjList[edge.target].push(edge.source);
        }
    });

    let foundEndNode = false;
    
    const dfsVisit = (u: string, parent: string | null = null) => {
        if (foundEndNode) return;
        time++;
        distances[u] = time;
        colors[u] = 'GRAY';
        if (parent) {
            predecessors[u] = parent;
        }
        // Check if we've found the end node
        if (endNodeId && u === endNodeId) {
            steps.push({
                stepNumber: stepNumber++,
                description: `Found target node ${nodes.find(n => n.id === u)?.label || u}`,
                currentNode: u,
                visitedNodes: Object.entries(colors)
                    .filter(([_, color]) => color !== 'WHITE')
                    .map(([id]) => id),
                highlightedNodeIds: [u],
                pseudocodeLines: [],
                dataStructures: {
                    colors: { ...colors },
                    distances: { ...distances },
                    predecessors: { ...predecessors }
                }
            });
            foundEndNode = true;
            return;
        }

        // Add step for node discovery (Pseudocode lines 12-14)
        const discoveryNodeLabel = nodes.find(n => n.id === u)?.label || u;
        steps.push({
            stepNumber: stepNumber++,
            description: `Discovering node ${discoveryNodeLabel}`,
            currentNode: u,
            pseudocodeLines: [12, 13, 14],
            visitedNodes: Object.entries(colors)
                .filter(([_, color]) => color !== 'WHITE')
                .map(([id]) => id),
            highlightedNodeIds: [u],
            dataStructures: {
                ...(steps[steps.length - 1]?.dataStructures || {}),
                colors: Object.fromEntries(
                    Object.entries(colors).map(([id, color]) => [id, color])
                ),
                predecessors: { ...predecessors },
                distances: { ...distances },
                finishTimes: { ...finishTimes }
            }
        });

        // Process neighbors
        for (const v of adjList[u]) {
            if (colors[v] === 'WHITE') {
                // Tree edge
                const edge = edges.find(e =>
                    (e.source === u && e.target === v) ||
                    (!isDirected && e.source === v && e.target === u)
                );
                if (edge) {
                    const classifiedEdge = { ...edge, type: EdgeType.TREE };
                    classifiedEdges.push(classifiedEdge);

                    // Tree edge processing (Pseudocode line 17)
                    const sourceLabel = nodes.find(n => n.id === u)?.label || u;
                    const targetLabel = nodes.find(n => n.id === v)?.label || v;
                    steps.push({
                        stepNumber: stepNumber++,
                        description: `Tree edge: ${sourceLabel} → ${targetLabel}`,
                        currentNode: u,
                        pseudocodeLines: [17],
                        highlightedNodeIds: [u, v],
                        highlightedEdgeIds: [edge.id],
                        visitedNodes: Object.entries(colors)
                            .filter(([_, color]) => color !== 'WHITE')
                            .map(([id]) => id),
                        dataStructures: {
                            ...(steps[steps.length - 1]?.dataStructures || {}),
                            colors: Object.fromEntries(
                                Object.entries(colors).map(([id, color]) => [id, color])
                            ),
                            predecessors: { ...predecessors },
                            distances: { ...distances },
                            finishTimes: { ...finishTimes },
                            edgeType: 'TREE',
                            edge: `${u} -> ${v}`
                        }
                    });
                }

                predecessors[v] = u;
                dfsVisit(v, u);
            } else if (colors[v] === 'GRAY' && (!isDirected && v !== parent)) {
                // Back edge (undirected) or cycle (directed)
                const edge = edges.find(e =>
                    (e.source === u && e.target === v) ||
                    (!isDirected && e.source === v && e.target === u)
                );

                if (edge) {
                    let edgeType = EdgeType.BACK
                    if (!isDirected) {
                        if (predecessors[u] === v || predecessors[v] === u) {
                            edgeType = EdgeType.TREE
                        }
                    }
                    const classifiedEdge = { ...edge, type: edgeType };
                    classifiedEdges.push(classifiedEdge);

                    // Determine if this back edge forms a cycle
                    const cycleDetected = isDirected || v !== parent;  // In undirected graphs, only report cycle if not just going back to parent
                    if (cycleDetected) {
                        hasCycle = true;
                    }

                    // Back/Cross edge processing (Pseudocode line 17)
                    const sourceLabel = nodes.find(n => n.id === u)?.label || u;
                    const targetLabel = nodes.find(n => n.id === v)?.label || v;
                    steps.push({
                        stepNumber: stepNumber++,
                        description: `${isDirected ? 'Back' : 'Back/Cross'} edge: ${sourceLabel} → ${targetLabel}${cycleDetected ? ' (Cycle Detected!)' : ''}`,
                        currentNode: u,
                        pseudocodeLines: [17],
                        highlightedNodeIds: [u, v],
                        highlightedEdgeIds: [edge.id],
                        visitedNodes: Object.entries(colors)
                            .filter(([_, color]) => color !== 'WHITE')
                            .map(([id]) => id),
                        dataStructures: {
                            ...(steps[steps.length - 1]?.dataStructures || {}),
                            colors: Object.fromEntries(
                                Object.entries(colors).map(([id, color]) => [id, color])
                            ),
                            predecessors: { ...predecessors },
                            distances: { ...distances },
                            finishTimes: { ...finishTimes },
                            edgeType: edgeType,
                            edge: `${u} -> ${v}`,
                            hasCycle: cycleDetected,
                            cycleInfo: cycleDetected ? 'Cycle detected in the graph' : undefined
                        }
                    });
                }
            } else if (isDirected && colors[v] === 'BLACK') {
                // For directed graphs, check for forward and cross edges
                const edge = edges.find(e => e.source === u && e.target === v);
                if (edge) {
                    const edgeType = distances[u] < distances[v] ?
                        EdgeType.FORWARD : EdgeType.CROSS;

                    const classifiedEdge = { ...edge, type: edgeType };
                    classifiedEdges.push(classifiedEdge);

                    // Forward/Cross edge processing (Pseudocode line 17)
                    const sourceLabel = nodes.find(n => n.id === u)?.label || u;
                    const targetLabel = nodes.find(n => n.id === v)?.label || v;
                    steps.push({
                        stepNumber: stepNumber++,
                        description: `${edgeType} edge: ${sourceLabel} → ${targetLabel}`,
                        currentNode: u,
                        pseudocodeLines: [17],
                        highlightedNodeIds: [u, v],
                        highlightedEdgeIds: [edge.id],
                        variables: {
                            edgeTypes: {
                                [`${u}-${v}`]: edgeType
                            }
                        },
                        dataStructures: {
                            edgeType: edgeType,
                            edge: `${u} -> ${v}`,
                            finishTimes: { ...finishTimes },
                            predecessors: { ...predecessors },
                            distances: { ...distances },
                            colors: Object.fromEntries(
                                Object.entries(colors).map(([id, color]) => [id, color])
                            ),
                        },
                        visitedNodes: [...visited],
                    });
                }
            }
        }

        colors[u] = 'BLACK';
        time++;
        finishTimes[u] = time;

        // Add step for node completion (Pseudocode lines 21-23)
        const completionNodeLabel = nodes.find(n => n.id === u)?.label || u;
        steps.push({
            stepNumber: stepNumber++,
            description: `Finished processing node ${completionNodeLabel}`,
            currentNode: u,
            pseudocodeLines: [21, 22, 23],
            visitedNodes: Object.entries(colors)
                .filter(([_, color]) => color !== 'WHITE')
                .map(([id]) => id),
            highlightedNodeIds: [u],
            dataStructures: {
                ...(steps[steps.length - 1]?.dataStructures || {}),
                colors: Object.fromEntries(
                    Object.entries(colors).map(([id, color]) => [id, color])
                ),
                predecessors: { ...predecessors },
                distances: { ...distances },
                finishTimes: { ...finishTimes }
            }
        });
    };

    // Start DFS from the start node
    if (colors[startNodeId] === 'WHITE') {
        dfsVisit(startNodeId);
    }

    // For disconnected graphs, visit remaining nodes
    nodes.forEach(node => {
        if (colors[node.id] === 'WHITE') {
            dfsVisit(node.id);
        }
    });

    return {
        steps,
        classifiedEdges,
        distances,
        colors,
        finishTimes,
        hasCycle,
        predecessors
    };
}

export function dijkstraShortestPath(
    nodes: readonly GraphNode[],
    edges: readonly GraphEdge[],
    startNodeId: string,
    endNodeId?: string
): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;
    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const queue = new Set<string>();

    const adjacencyList: Record<string, Array<{ node: string; weight: number }>> = {};
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
        distances[node.id] = Infinity;
        previous[node.id] = null;
        queue.add(node.id);
    });

    distances[startNodeId] = 0;

    edges.forEach(edge => {
        const weight = edge.weight || 1;
        adjacencyList[edge.source]?.push({ node: edge.target, weight });
        if (!edges.some(e => e.source === edge.target && e.target === edge.source)) {
            adjacencyList[edge.target]?.push({ node: edge.source, weight });
        }
    });

    const getEdgeId = (source: string, target: string) => {
        const edge = edges.find(e => (e.source === source && e.target === target) || (e.source === target && e.target === source));
        return edge?.id;
    };

    // Initialization step (Pseudocode lines 1-5)
    steps.push({
        stepNumber: stepNumber++,
        description: "Initialization: Set all distances to infinity, except for the start node (0).",
        visitedNodes: [],
        pseudocodeLines: [1, 2, 3, 4, 5],
        dataStructures: {
            distances: { ...distances },
            previous: { ...previous }
        },
    });

    while (queue.size > 0) {
        let currentNodeId = null;
        let minDistance = Infinity;
        for (const nodeId of queue) {
            if (distances[nodeId] < minDistance) {
                minDistance = distances[nodeId];
                currentNodeId = nodeId;
            }
        }

        if (currentNodeId === null || minDistance === Infinity) break;

        const currentNode = nodes.find(n => n.id === currentNodeId);
        queue.delete(currentNodeId);

        // Select node with minimum distance (Pseudocode line 7)
        steps.push({
            stepNumber: stepNumber++,
            description: `Select node ${currentNode?.label} with the smallest distance (${minDistance}).`,
            visitedNodes: Object.keys(previous).filter(id => previous[id] !== null),
            currentNode: currentNodeId,
            highlightedNodeIds: [currentNodeId],
            pseudocodeLines: [7],
            dataStructures: {
                distances: { ...distances },
                previous: { ...previous }
            },
        });

        if (endNodeId && currentNodeId === endNodeId) {
            // Early termination when end node is reached (Pseudocode line 8-9)
            steps.push({
                stepNumber: stepNumber++,
                description: `Reached end node ${currentNode?.label}.`,
                visitedNodes: Object.keys(previous).filter(id => previous[id] !== null),
                currentNode: currentNodeId,
                pseudocodeLines: [8, 9],
                dataStructures: {
                    distances: { ...distances },
                    previous: { ...previous }
                },
            });
            break;
        }

        const neighbors = adjacencyList[currentNodeId] || [];
        for (const { node: neighborId, weight } of neighbors) {
            const edgeId = getEdgeId(currentNodeId, neighborId);
            // Check each neighbor (Pseudocode line 10)
            steps.push({
                stepNumber: stepNumber++,
                description: `Checking neighbor ${nodes.find(n => n.id === neighborId)?.label} of ${currentNode?.label}.`,
                visitedNodes: Object.keys(previous).filter(id => previous[id] !== null),
                currentNode: currentNodeId,
                highlightedNodeIds: [currentNodeId, neighborId],
                highlightedEdgeIds: edgeId ? [edgeId] : [],
                pseudocodeLines: [10],
                dataStructures: {
                    distances: { ...distances },
                    previous: { ...previous }
                },
            });

            const newDistance = distances[currentNodeId] + weight;
            if (newDistance < distances[neighborId]) {
                distances[neighborId] = newDistance;
                previous[neighborId] = currentNodeId;
                // Relaxation step (Pseudocode lines 11-14)
                steps.push({
                    stepNumber: stepNumber++,
                    description: `Updated distance to ${nodes.find(n => n.id === neighborId)?.label} to ${newDistance}.`,
                    visitedNodes: Object.keys(previous).filter(id => previous[id] !== null),
                    currentNode: currentNodeId,
                    highlightedNodeIds: [neighborId],
                    highlightedEdgeIds: edgeId ? [edgeId] : [],
                    pseudocodeLines: [11, 12, 13, 14],
                    dataStructures: {
                        distances: { ...distances },
                        previous: { ...previous }
                    },
                });
            }
        }
    }

    const path: string[] = [];
    if (endNodeId && distances[endNodeId] !== Infinity) {
        let current = endNodeId;
        while (current) {
            path.unshift(current);
            current = previous[current]!;
        }
    }

    // Algorithm completion (Pseudocode line 16)
    steps.push({
        stepNumber: stepNumber++,
        description: "Dijkstra's algorithm complete.",
        visitedNodes: nodes.map(n => n.id),
        pseudocodeLines: [16],
        dataStructures: {
            distances: { ...distances },
            previous: { ...previous }
        },
    });

    return {
        steps,
        result: {
            distances,
            previous,
            path,
            distance: endNodeId ? distances[endNodeId] : undefined,
            success: endNodeId ? distances[endNodeId] !== Infinity : true,
        },
    };
}

export function findConnectedComponents(
    nodes: readonly GraphNode[],
    edges: readonly GraphEdge[]
): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;
    const visited = new Set<string>();
    const components: Record<string, number> = {};
    let componentId = 0;

    const adjacencyList: Record<string, string[]> = {};
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
    });

    edges.forEach(edge => {
        adjacencyList[edge.source].push(edge.target);
        if (!edges.some(e => e.source === edge.target && e.target === edge.source)) {
            adjacencyList[edge.target].push(edge.source);
        }
    });

    const dfs = (nodeId: string) => {
        const stack: string[] = [nodeId];
        visited.add(nodeId);
        components[nodeId] = componentId;

        while (stack.length > 0) {
            const current = stack.pop()!;
            const currentNode = nodes.find(n => n.id === current);

            steps.push({
                stepNumber: stepNumber++,
                description: `Processing node ${currentNode?.label || current} in component ${componentId + 1}`,
                visitedNodes: Array.from(visited),
                currentNode: current,
                highlightedNodeIds: [current],
                dataStructures: {
                    stack: [...stack],
                    visited: Array.from(visited),
                    components: { ...components }
                },
                variables: {
                    currentComponent: componentId + 1,
                    components: { ...components }
                }
            });

            for (const neighbor of adjacencyList[current] || []) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    components[neighbor] = componentId;
                    stack.push(neighbor);
                }
            }
        }
    };

    steps.push({
        stepNumber: stepNumber++,
        description: "Starting connected components detection",
        visitedNodes: [],
        dataStructures: {
            components: {}
        },
        variables: {
            currentComponent: 0
        }
    });

    for (const node of nodes) {
        if (!visited.has(node.id)) {
            steps.push({
                stepNumber: stepNumber++,
                description: `Found new component ${componentId + 1} starting at node ${node.label || node.id}`,
                visitedNodes: Array.from(visited),
                highlightedNodeIds: [node.id],
                dataStructures: {
                    components: { ...components }
                },
                variables: {
                    currentComponent: componentId + 1,
                    components: { ...components }
                }
            });

            dfs(node.id);
            componentId++;
        }
    }

    steps.push({
        stepNumber: stepNumber++,
        description: `Found ${componentId} connected component(s)`,
        visitedNodes: Array.from(visited),
        dataStructures: {
            components: { ...components }
        },
        variables: {
            totalComponents: componentId,
            components: { ...components }
        }
    });

    return { steps, result: { components, count: componentId } };
}

export function findStronglyConnectedComponents(
    nodes: readonly GraphNode[],
    edges: readonly GraphEdge[]
): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;
    let index = 0;
    const stack: string[] = [];
    const queue = new Set<string>();
    const indices: Record<string, number> = {};
    const lowLink: Record<string, number> = {};
    const components: Record<string, number> = {};
    let componentCount = 0;

    const adjacencyList: Record<string, string[]> = {};
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
        indices[node.id] = -1;
    });

    edges.forEach(edge => {
        adjacencyList[edge.source].push(edge.target);
    });

    const strongConnect = (v: string) => {
        indices[v] = index;
        lowLink[v] = index;
        index++;
        stack.push(v);
        queue.add(v);

        const currentNode = nodes.find(n => n.id === v);
        steps.push({
            stepNumber: stepNumber++,
            description: `Processing node ${currentNode?.label || v}`,
            visitedNodes: Object.keys(indices).filter(k => indices[k] >= 0),
            currentNode: v,
            highlightedNodeIds: [v],
            dataStructures: {
                stack: [...stack],
                indices: { ...indices },
                lowLink: { ...lowLink },
                queue: Array.from(queue),
                components: { ...components }
            },
            variables: {
                currentComponent: componentCount + 1,
                components: { ...components }
            }
        });

        for (const w of adjacencyList[v] || []) {
            if (indices[w] < 0) {
                strongConnect(w);
                lowLink[v] = Math.min(lowLink[v], lowLink[w]);
            } else if (queue.has(w)) {
                lowLink[v] = Math.min(lowLink[v], indices[w]);
            }
        }

        if (lowLink[v] === indices[v]) {
            let w: string;
            const componentNodes: string[] = [];

            do {
                w = stack.pop()!;
                queue.delete(w);
                components[w] = componentCount;
                componentNodes.push(w);
            } while (w !== v);

            steps.push({
                stepNumber: stepNumber++,
                description: `Found strongly connected component ${componentCount + 1} with nodes: ${componentNodes.join(', ')}`,
                visitedNodes: Object.keys(indices).filter(k => indices[k] >= 0),
                highlightedNodeIds: [...componentNodes],
                dataStructures: {
                    stack: [...stack],
                    indices: { ...indices },
                    lowLink: { ...lowLink },
                    queue: Array.from(queue),
                    components: { ...components }
                },
                variables: {
                    currentComponent: componentCount + 1,
                    components: { ...components }
                }
            });

            componentCount++;
        }
    };

    steps.push({
        stepNumber: stepNumber++,
        description: "Starting strongly connected components detection",
        visitedNodes: [],
        dataStructures: {
            components: {}
        },
        variables: {
            currentComponent: 0
        }
    });

    for (const node of nodes) {
        if (indices[node.id] < 0) {
            strongConnect(node.id);
        }
    }

    steps.push({
        stepNumber: stepNumber++,
        description: `Found ${componentCount} strongly connected component(s)`,
        visitedNodes: Object.keys(indices).filter(k => indices[k] >= 0),
        dataStructures: {
            components: { ...components }
        },
        variables: {
            totalComponents: componentCount,
            components: { ...components }
        }
    });

    return { steps, result: { components, count: componentCount } };
}

export function primMST(nodes: readonly GraphNode[], edges: readonly GraphEdge[]): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    let stepNumber = 0;
    const result: GraphEdge[] = [];
    const queue = new Set<string>();
    const minEdge = new Map<string, { weight: number, source: string | null }>();
    const parent: Record<string, string | null> = {};
    const key: Record<string, number> = {};
    const adjacencyList: Record<string, Array<{ id: string, weight: number }>> = {};

    // Initialize data structures
    nodes.forEach(node => {
        adjacencyList[node.id] = [];
        minEdge.set(node.id, { weight: Infinity, source: null });
        key[node.id] = Infinity;
        parent[node.id] = null;
    });

    // Build adjacency list
    edges.forEach(edge => {
        adjacencyList[edge.source].push({ id: edge.target, weight: edge.weight || 1 });
        if (!edges.some(e => e.source === edge.target && e.target === edge.source)) {
            adjacencyList[edge.target].push({ id: edge.source, weight: edge.weight || 1 });
        }
    });

    // Start with the first node
    const startNode = nodes[0]?.id;
    if (!startNode) return { steps, result: { mst: [], totalWeight: 0 } };

    key[startNode] = 0;
    minEdge.set(startNode, { weight: 0, source: null });

    steps.push({
        stepNumber: stepNumber++,
        description: `Starting Prim's algorithm from node ${startNode}`,
        visitedNodes: [],
        dataStructures: {
            inMST: [],
            minEdge: Object.fromEntries(minEdge),
            parent: { ...parent }
        },
        variables: {
            currentStep: 'initialization',
            currentMinNode: startNode,
            currentMinWeight: 0
        }
    });

    // Create a priority queue (min-heap) based on edge weights
    const priorityQueue = [...nodes];
    priorityQueue.sort((a, b) => key[a.id] - key[b.id]);

    while (priorityQueue.length > 0) {
        // Get the node with the minimum key value
        priorityQueue.sort((a, b) => key[a.id] - key[b.id]);
        const u = priorityQueue.shift()!;
        queue.add(u.id);

        // Add edge to result if it's not the first node
        if (parent[u.id] !== null) {
            const edge = edges.find(e =>
                (e.source === parent[u.id] && e.target === u.id) ||
                (e.source === u.id && e.target === parent[u.id])
            );
            if (edge) {
                result.push(edge);
            }
        }

        steps.push({
            stepNumber: stepNumber++,
            description: `Adding node ${u.id} to MST`,
            visitedNodes: Array.from(queue),
            highlightedNodeIds: [u.id],
            /**highlightedEdgeIds: parent[u.id] ? [
                edges.find(e =>
                    (e.source === parent[u.id] && e.target === u.id) ||
                    (e.source === u.id && e.target === parent[u.id])
                )?.id
            ].filter(Boolean) : [],*/
            dataStructures: {
                queue: Array.from(queue),
                minEdge: Object.fromEntries(minEdge),
                parent: { ...parent },
                key: { ...key }
            },
            variables: {
                currentStep: 'add_to_mst',
                currentMinNode: u.id,
                currentMinWeight: key[u.id]
            }
        });

        // Update key values of adjacent vertices
        for (const v of adjacencyList[u.id] || []) {
            const edge = edges.find(e =>
                (e.source === u.id && e.target === v.id) ||
                (e.source === v.id && e.target === u.id)
            );

            if (!queue.has(v.id) && v.weight < key[v.id]) {
                key[v.id] = v.weight;
                parent[v.id] = u.id;
                minEdge.set(v.id, { weight: v.weight, source: u.id });

                steps.push({
                    stepNumber: stepNumber++,
                    description: `Updating key for node ${v.id} to ${v.weight}`,
                    visitedNodes: Array.from(queue),
                    highlightedNodeIds: [u.id, v.id],
                    highlightedEdgeIds: edge ? [edge.id] : [],
                    dataStructures: {
                        queue: Array.from(queue),
                        minEdge: Object.fromEntries(minEdge),
                        parent: { ...parent },
                        key: { ...key }
                    },
                    variables: {
                        currentStep: 'update_key',
                        currentNode: u.id,
                        neighborNode: v.id,
                        newKey: v.weight
                    }
                });
            }
        }
    }

    const totalWeight = result.reduce((sum, edge) => sum + (edge.weight || 1), 0);

    steps.push({
        stepNumber: stepNumber++,
        description: `Prim's algorithm completed. Total MST weight: ${totalWeight}`,
        visitedNodes: Array.from(queue),
        dataStructures: {
            queue: Array.from(queue),
            minEdge: Object.fromEntries(minEdge),
            parent: { ...parent },
            key: { ...key }
        },
        variables: {
            currentStep: 'completed',
            totalWeight
        }
    });

    return {
        steps,
        result: {
            mst: result,
            totalWeight
        }
    };
}

export function kruskalMST(nodes: readonly GraphNode[], edges: readonly GraphEdge[]): AlgorithmVisualization {
    const steps: AlgorithmStep[] = [];
    const result: GraphEdge[] = [];

    // Sort edges by weight
    const sortedEdges = [...edges].sort((a, b) => (a.weight || 1) - (b.weight || 1));

    // Union-Find data structure
    const parent: Record<string, string> = {};
    const rank: Record<string, number> = {};

    // Initialize union-find
    nodes.forEach(node => {
        parent[node.id] = node.id;
        rank[node.id] = 0;
    });

    function find(x: string): string {
        if (parent[x] !== x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    function union(x: string, y: string): boolean {
        const rootX = find(x);
        const rootY = find(y);

        if (rootX === rootY) return false;

        if (rank[rootX] < rank[rootY]) {
            parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
            parent[rootY] = rootX;
        } else {
            parent[rootY] = rootX;
            rank[rootX]++;
        }

        return true;
    }

    let stepNumber = 1;

    steps.push({
        stepNumber: stepNumber++,
        description: "Sort edges by weight and initialize union-find",
        visitedNodes: [],
    });

    for (const edge of sortedEdges) {
        const sourceLabel = nodes.find(n => n.id === edge.source)?.label;
        const targetLabel = nodes.find(n => n.id === edge.target)?.label;

        if (union(edge.source, edge.target)) {
            result.push(edge);

            steps.push({
                stepNumber: stepNumber++,
                description: `Add edge ${sourceLabel}-${targetLabel} (weight: ${edge.weight || 1}) to MST`,
                visitedNodes: [],
            });

            if (result.length === nodes.length - 1) break;
        } else {
            steps.push({
                stepNumber: stepNumber++,
                description: `Skip edge ${sourceLabel}-${targetLabel} (would create cycle)`,
                visitedNodes: [],
            });
        }
    }

    steps.push({
        stepNumber: stepNumber++,
        description: "Minimum Spanning Tree complete",
        visitedNodes: [],
    });

    const totalCost = result.reduce((sum, edge) => sum + (edge.weight || 1), 0);

    return {
        steps,
        result: {
            spanningTree: result,
            cost: totalCost,
            success: result.length === nodes.length - 1
        }
    };
}
