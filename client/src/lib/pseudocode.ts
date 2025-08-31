export interface PseudocodeLine {
  lineNumber: number;
  content: string;
  isActive?: boolean;
}

export const ALGORITHM_PSEUDOCODE: Record<string, PseudocodeLine[]> = {
  bfs: [
    { lineNumber: 1, content: 'BFS(G, start):' },
    { lineNumber: 2, content: '    for each node in G.nodes' },
    { lineNumber: 3, content: '        node.distance = ∞' },
    { lineNumber: 4, content: '        node.predecessor = null' },
    { lineNumber: 5, content: '    ' },
    { lineNumber: 6, content: '    start.distance = 0' },
    { lineNumber: 7, content: '    queue = new Queue()' },
    { lineNumber: 8, content: '    queue.enqueue(start)' },
    { lineNumber: 9, content: '    ' },
    { lineNumber: 10, content: '    while queue is not empty' },
    { lineNumber: 11, content: '        current = queue.dequeue()' },
    { lineNumber: 12, content: '        for each neighbor of current' },
    { lineNumber: 13, content: '            if neighbor.distance == ∞' },
    { lineNumber: 14, content: '                neighbor.distance = current.distance + 1' },
    { lineNumber: 15, content: '                neighbor.predecessor = current' },
    { lineNumber: 16, content: '                queue.enqueue(neighbor)' },
  ],
  
  dfs: [
    { lineNumber: 1, content: 'DFS(G):' },
    { lineNumber: 2, content: '    for each node in G.nodes' },
    { lineNumber: 3, content: '        node.color = WHITE' },
    { lineNumber: 4, content: '        node.predecessor = null' },
    { lineNumber: 5, content: '    time = 0' },
    { lineNumber: 6, content: '    ' },
    { lineNumber: 7, content: '    for each node in G.nodes' },
    { lineNumber: 8, content: '        if node.color == WHITE' },
    { lineNumber: 9, content: '            DFS-VISIT(G, node)' },
    { lineNumber: 10, content: '' },
    { lineNumber: 11, content: 'DFS-VISIT(G, u):' },
    { lineNumber: 12, content: '    time = time + 1' },
    { lineNumber: 13, content: '    u.discovery = time' },
    { lineNumber: 14, content: '    u.color = GRAY' },
    { lineNumber: 15, content: '    ' },
    { lineNumber: 16, content: '    for each v in G.adj[u]' },
    { lineNumber: 17, content: '        if v.color == WHITE' },
    { lineNumber: 18, content: '            v.predecessor = u' },
    { lineNumber: 19, content: '            DFS-VISIT(G, v)' },
    { lineNumber: 20, content: '    ' },
    { lineNumber: 21, content: '    u.color = BLACK' },
    { lineNumber: 22, content: '    time = time + 1' },
    { lineNumber: 23, content: '    u.finish = time' },
  ],

  dijkstra: [
    { lineNumber: 1, content: 'DIJKSTRA(G, w, s):' },
    { lineNumber: 2, content: '    INITIALIZE-SINGLE-SOURCE(G, s)' },
    { lineNumber: 3, content: '    S = ∅' },
    { lineNumber: 4, content: '    Q = G.V' },
    { lineNumber: 5, content: '    ' },
    { lineNumber: 6, content: '    while Q is not empty' },
    { lineNumber: 7, content: '        u = EXTRACT-MIN(Q)' },
    { lineNumber: 8, content: '        S = S ∪ {u}' },
    { lineNumber: 9, content: '        for each vertex v in G.Adj[u]' },
    { lineNumber: 10, content: '            RELAX(u, v, w)' },
    { lineNumber: 11, content: '' },
    { lineNumber: 12, content: 'INITIALIZE-SINGLE-SOURCE(G, s):' },
    { lineNumber: 13, content: '    for each vertex v in G.V' },
    { lineNumber: 14, content: '        v.d = ∞' },
    { lineNumber: 15, content: '        v.π = NIL' },
    { lineNumber: 16, content: '    s.d = 0' },
    { lineNumber: 17, content: '' },
    { lineNumber: 18, content: 'RELAX(u, v, w):' },
    { lineNumber: 19, content: '    if v.d > u.d + w(u, v)' },
    { lineNumber: 20, content: '        v.d = u.d + w(u, v)' },
    { lineNumber: 21, content: '        v.π = u' },
  ],
  
  primMST: [
    { lineNumber: 1, content: 'PRIM-MST(G, w, r):' },
    { lineNumber: 2, content: '    for each u in G.V' },
    { lineNumber: 3, content: '        u.key = ∞' },
    { lineNumber: 4, content: '        u.π = NIL' },
    { lineNumber: 5, content: '    r.key = 0' },
    { lineNumber: 6, content: '    Q = G.V' },
    { lineNumber: 7, content: '    ' },
    { lineNumber: 8, content: '    while Q is not empty' },
    { lineNumber: 9, content: '        u = EXTRACT-MIN(Q)' },
    { lineNumber: 10, content: '        for each v in G.Adj[u]' },
    { lineNumber: 11, content: '            if v ∈ Q and w(u,v) < v.key' },
    { lineNumber: 12, content: '                v.π = u' },
    { lineNumber: 13, content: '                v.key = w(u,v)' },
  ],
  
  kruskalMST: [
    { lineNumber: 1, content: 'KRUSKAL-MST(G, w):' },
    { lineNumber: 2, content: '    A = ∅' },
    { lineNumber: 3, content: '    for each vertex v in G.V' },
    { lineNumber: 4, content: '        MAKE-SET(v)' },
    { lineNumber: 5, content: '    sort edges of G.E by weight w' },
    { lineNumber: 6, content: '    ' },
    { lineNumber: 7, content: '    for each edge (u,v) in G.E, in order' },
    { lineNumber: 8, content: '        if FIND-SET(u) ≠ FIND-SET(v)' },
    { lineNumber: 9, content: '            A = A ∪ {(u,v)}' },
    { lineNumber: 10, content: '            UNION(u,v)' },
    { lineNumber: 11, content: '    return A' },
  ],
  
  connectedComponents: [
    { lineNumber: 1, content: 'CONNECTED-COMPONENTS(G):' },
    { lineNumber: 2, content: '    for each vertex v in G.V' },
    { lineNumber: 3, content: '        MAKE-SET(v)' },
    { lineNumber: 4, content: '    ' },
    { lineNumber: 5, content: '    for each edge (u,v) in G.E' },
    { lineNumber: 6, content: '        if FIND-SET(u) ≠ FIND-SET(v)' },
    { lineNumber: 7, content: '            UNION(u,v)' },
    { lineNumber: 8, content: '    ' },
    { lineNumber: 9, content: '    components = empty dictionary' },
    { lineNumber: 10, content: '    for each vertex v in G.V' },
    { lineNumber: 11, content: '        root = FIND-SET(v)' },
    { lineNumber: 12, content: '        if root not in components' },
    { lineNumber: 13, content: '            components[root] = []' },
    { lineNumber: 14, content: '        components[root].append(v)' },
    { lineNumber: 15, content: '    return components' },
  ],
  
  stronglyConnectedComponents: [
    { lineNumber: 1, content: 'STRONGLY-CONNECTED-COMPONENTS(G):' },
    { lineNumber: 2, content: '    call DFS(G) to compute finishing times u.f for each vertex u' },
    { lineNumber: 3, content: '    compute G^T' },
    { lineNumber: 4, content: '    call DFS(G^T), but in the main loop of DFS, consider vertices in order of decreasing u.f' },
    { lineNumber: 5, content: '    output the vertices of each tree in the depth-first forest formed in line 4 as a separate SCC' },
    { lineNumber: 6, content: '' },
    { lineNumber: 7, content: 'DFS(G):' },
    { lineNumber: 8, content: '    for each vertex u in G.V' },
    { lineNumber: 9, content: '        u.color = WHITE' },
    { lineNumber: 10, content: '        u.π = NIL' },
    { lineNumber: 11, content: '    time = 0' },
    { lineNumber: 12, content: '    for each vertex u in G.V' },
    { lineNumber: 13, content: '        if u.color == WHITE' },
    { lineNumber: 14, content: '            DFS-VISIT(G, u)' },
    { lineNumber: 15, content: '' },
    { lineNumber: 16, content: 'DFS-VISIT(G, u):' },
    { lineNumber: 17, content: '    time = time + 1' },
    { lineNumber: 18, content: '    u.d = time' },
    { lineNumber: 19, content: '    u.color = GRAY' },
    { lineNumber: 20, content: '    for each v in G.Adj[u]' },
    { lineNumber: 21, content: '        if v.color == WHITE' },
    { lineNumber: 22, content: '            v.π = u' },
    { lineNumber: 23, content: '            DFS-VISIT(G, v)' },
    { lineNumber: 24, content: '    u.color = BLACK' },
    { lineNumber: 25, content: '    time = time + 1' },
    { lineNumber: 26, content: '    u.f = time' },
  ],
};

export const getPseudocodeForAlgorithm = (algorithmId: string): PseudocodeLine[] => {
  return ALGORITHM_PSEUDOCODE[algorithmId] || [];
};

export const getActiveLineNumbers = (algorithmId: string, stepNumber: number): number[] => {
  // Map algorithm steps to pseudocode line numbers
  const stepMappings: Record<string, Record<number, number[]>> = {
    // BFS mappings
    bfs: {
      0: [1, 2, 3, 4],
      1: [5, 6, 7, 8],
      2: [10],
      3: [11, 12, 13, 14, 15, 16],
    },
    
    // DFS mappings
    dfs: {
      0: [1, 2, 3, 4],
      1: [5, 6],
      2: [7, 8, 9, 10, 11],
      3: [12, 13, 14, 15, 16],
      4: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    },
    
    // Dijkstra's mappings
    dijkstra: {
      0: [1, 2, 3, 4],
      1: [5, 6, 7, 8, 9, 10, 11, 12],
      2: [13, 14, 15, 16, 17, 18, 19],
    },
    
    // Prim's MST mappings
    primMST: {
      0: [1, 2, 3, 4, 5, 6],
      1: [8, 9],
      2: [10, 11, 12, 13],
    },
    
    // Kruskal's MST mappings
    kruskalMST: {
      0: [1, 2, 3, 4],
      1: [5],
      2: [7, 8, 9, 10],
      3: [11],
    },
    
    // Connected Components mappings
    connectedComponents: {
      0: [1, 2, 3],
      1: [4, 5, 6, 7],
      2: [9, 10, 11, 12, 13, 14],
      3: [15],
    },
    
    // Strongly Connected Components mappings
    stronglyConnectedComponents: {
      0: [1, 2, 3, 4, 5],
      1: [7, 8, 9, 10, 11, 12, 13, 14],
      2: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    },
  };
  
  // Get the mapping for the current algorithm or return an empty array if not found
  const algorithmMapping = stepMappings[algorithmId] || {};
  
  // Find the closest step number that's less than or equal to the current step
  let closestStep = -1;
  for (const step in algorithmMapping) {
    const stepNum = parseInt(step, 10);
    if (stepNum <= stepNumber && stepNum > closestStep) {
      closestStep = stepNum;
    }
  }
  
  // Return the corresponding pseudocode lines or an empty array if no mapping found
  return closestStep >= 0 ? algorithmMapping[closestStep] : [];
};
