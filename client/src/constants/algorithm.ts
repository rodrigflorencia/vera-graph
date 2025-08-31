export const ALGORITHMS = {
    bfs: {
        name: 'Breadth-First Search',
        requiresEndNode: true,
        category: 'traversal',
        description: 'Explores all neighbor nodes at the present depth prior to moving on to nodes at the next depth level.'
    },
    dfs: {
        name: 'Depth-First Search',
        requiresEndNode: true,
        category: 'traversal',
        description: 'Explores as far as possible along each branch before backtracking.'
    },
    dijkstra: {
        name: "Dijkstra's Algorithm",
        requiresEndNode: true,
        category: 'shortest_path',
        description: 'Finds the shortest paths between nodes in a weighted graph.'
    },
    kruskal: {
        name: "Kruskal's Algorithm",
        requiresEndNode: false,
        category: 'minimum_spanning_tree',
        description: 'Finds a minimum spanning forest of an undirected edge-weighted graph.'
    },
    prim: {
        name: "Prim's Algorithm",
        requiresEndNode: false,
        category: 'minimum_spanning_tree',
        description: 'Finds a minimum spanning tree for a weighted undirected graph.'
    },
    connected: {
        name: 'Connected Components',
        requiresEndNode: false,
        category: 'connectivity',
        description: 'Finds all connected components in an undirected graph.'
    },
    scc: {
        name: 'Strongly Connected Components',
        requiresEndNode: false,
        category: 'connectivity',
        description: 'Finds all strongly connected components in a directed graph.'
    }
};