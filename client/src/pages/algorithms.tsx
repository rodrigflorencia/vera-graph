import { useState, useCallback } from 'react';
import { GraphNode, GraphEdge, AlgorithmStep } from "@shared/schema";
import { GraphVisualizer } from "@/components/graph-visualizer";
import { AlgorithmStepTable } from "@/components/algorithm-step-table";
import { ALGORITHMS } from "@/constants/algorithm";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StepBack, Play, Pause, StepForward, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    breadthFirstSearch,
    depthFirstSearch,
    dijkstraShortestPath,
    kruskalMST,
    primMST,
    findConnectedComponents,
    findStronglyConnectedComponents
} from "@/lib/graph-algorithms";
import PseudocodePanel from '@/components/pseudocode-panel';
import { getPseudocodeForAlgorithm } from '@/lib/pseudocode';

export default function Algorithms() {
    
    const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("bfs");
    const [startNode, setStartNode] = useState<string>("");
    const [endNode, setEndNode] = useState<string>("");
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [algorithmSteps, setAlgorithmSteps] = useState<AlgorithmStep[]>([]);
    const [visitedNodes, setVisitedNodes] = useState<ReadonlySet<string>>(new Set());
    const [currentNodes, setCurrentNodes] = useState<ReadonlySet<string>>(new Set());
    const [highlightedNodes, setHighlightedNodes] = useState<ReadonlySet<string>>(new Set());
    const [highlightedEdges, setHighlightedEdges] = useState<ReadonlySet<string>>(new Set());
    const [graphState, setGraphState] = useState({
        nodes: [] as GraphNode[],
        edges: [] as GraphEdge[],
        isWeighted: false,
        isDirected: false
    });


    
    // Handle graph state updates from GraphVisualizer
    const handleGraphStateChange = useCallback((newState: any) => {
        setGraphState(prev => ({
            ...prev,
            ...newState
        }));
    }, [highlightedEdges, highlightedNodes, visitedNodes, currentNodes]);

    function getState(targetStep: AlgorithmStep, nodeId: string): string {
        let s = 'DEFAULT';
        if (targetStep.visitedNodes?.includes(nodeId)) {
            s = 'VISITED';
        } else if (targetStep.currentNode === nodeId) {
            s = 'CURRENT';
        } else 
            if (targetStep.highlightedNodeIds?.includes(nodeId))
                s = 'HIGHLIGHTED';
        
        return s;

    }

    const updateGraphStateFromStep = useCallback((step: AlgorithmStep) => {
        if (!step) return;
        setGraphState(prevState => {
            const newNodes = prevState.nodes.map(node => ({
                ...node,
                state: getState(step, node.id)
            }));

            const newEdges = prevState.edges.map(edge => ({
                ...edge,
                state: step.highlightedEdgeIds?.includes(edge.id) ? 'highlighted' : 'default'
            }));

            return {
                ...prevState,
                nodes: newNodes,
                edges: newEdges
            };
        });

        // Update the visualization state
        const newVisitedNodes = new Set<string>([...visitedNodes, ...(step.visitedNodes || [])]);
        const newCurrentNodes = new Set<string>(step.currentNode ? [step.currentNode] : []);
        const newHighlightedEdges = new Set<string>(step.highlightedEdgeIds || []);
        const newHighlightedNodes = new Set<string>(step.highlightedNodeIds || []);

        setVisitedNodes(newVisitedNodes);
        setCurrentNodes(newCurrentNodes);
        setHighlightedEdges(newHighlightedEdges);
        setHighlightedNodes(newHighlightedNodes);

    }, [algorithmSteps, graphState, handleGraphStateChange, startNode]);

    const updateVisualizationState = useCallback((stepNumber: number) => {

        if (algorithmSteps.length === 0 || stepNumber < 0 || stepNumber >= algorithmSteps.length) return;
        const step = algorithmSteps[stepNumber];
        if (!step) return;

        // Update visited nodes
        const newVisitedNodes = new Set(visitedNodes);
        if (step.visitedNodes) {
            step.visitedNodes.forEach(nodeId => newVisitedNodes.add(nodeId));
        }

        // Update current nodes
        const newCurrentNodes = new Set<string>();
        if (step.currentNode) {
            newCurrentNodes.add(step.currentNode);
        } else if (step.currentNodes) {
            step.currentNodes.forEach(nodeId => newCurrentNodes.add(nodeId));
        }

        // Update highlighted nodes and edges
        const newHighlightedNodes = new Set(step.highlightedNodeIds || []);
        const newHighlightedEdges = new Set(step.highlightedEdgeIds || []);

        // Update state
        setVisitedNodes(newVisitedNodes);
        setCurrentNodes(newCurrentNodes);
        setHighlightedNodes(newHighlightedNodes);
        setHighlightedEdges(newHighlightedEdges);

    }, [algorithmSteps, visitedNodes]);


    const handleStepForward = useCallback(() => {
        if (currentStep < algorithmSteps.length - 1) {
            const nextStep = currentStep + 1;
            setCurrentStep(nextStep);
            updateGraphStateFromStep(algorithmSteps[nextStep]);
        } else {
            setIsPlaying(false);
        }
    }, [currentStep, algorithmSteps]);

    const handleStepBackward = useCallback(() => {
        if (currentStep > 0) {
            const prevStep = currentStep - 1;
            setCurrentStep(prevStep);
            updateGraphStateFromStep(algorithmSteps[prevStep]);
        }
    }, [currentStep, algorithmSteps]);


    const resetVisualization = useCallback(() => {
        // Reset all visualization states
        setVisitedNodes(new Set());
        setCurrentNodes(new Set());
        setHighlightedNodes(new Set());
        setHighlightedEdges(new Set());
        setAlgorithmSteps([]);
        setCurrentStep(0);
        
        // Reset node states
        setGraphState(prev => ({
            ...prev,
            nodes: prev.nodes.map(node => ({
                ...node,
                state: 'DEFAULT'
            })),
            edges: prev.edges.map(edge => ({
                ...edge,
                state: 'default'
            }))
        }));
    }, []);

    // Reuse the reset function for handleRestart
    const handleRestart = useCallback(() => {
        resetVisualization();
    }, [resetVisualization]);

    // Update handlers to reset visualization when algorithm or nodes change
    const handleAlgorithmSelect = useCallback((algorithm: string) => {
        setSelectedAlgorithm(algorithm);
        resetVisualization();
    }, [resetVisualization]);

    const handleStartNodeChange = useCallback((nodeId: string) => {
        setStartNode(nodeId);
        resetVisualization();
    }, [resetVisualization]);

    const handleEndNodeChange = useCallback((nodeId: string) => {
        setEndNode(nodeId);
        resetVisualization();
    }, [resetVisualization]);

    const handleRunAlgorithm = useCallback((algorithmId?: string) => {
        const algo = algorithmId || selectedAlgorithm;
        if (!algo) {
            alert("Error: No algorithm selected");
            return;
        }
        if (!startNode) {
            alert("Error: Start node is required");
            return;
        }
        
        // Check algorithm requirements
        if (algo === 'dijkstra' && !graphState.isWeighted) {
            alert("Error: Dijkstra's algorithm requires a weighted graph");
            return;
        }
        
        // Check if the graph is undirected for connected components
        if (algo === 'connected' && graphState.isDirected) {
            alert("Error: Connected Components algorithm requires an undirected graph");
            return;
        }
        
        // Check if the graph is directed for strongly connected components
        if (algo === 'scc' && !graphState.isDirected) {
            alert("Error: Strongly Connected Components algorithm requires a directed graph");
            return;
        }

        let result;
        try {

            switch (algo) {
                case "bfs":
                    result = endNode 
                        ? breadthFirstSearch(graphState.nodes, graphState.edges, startNode, graphState.isDirected, endNode)
                        : breadthFirstSearch(graphState.nodes, graphState.edges, startNode, graphState.isDirected);
                    break;
                case "dfs":
                    result = endNode 
                        ? depthFirstSearch(graphState.nodes, graphState.edges, startNode, graphState.isDirected, endNode)
                        : depthFirstSearch(graphState.nodes, graphState.edges, startNode, graphState.isDirected);
                    break;
                case "dijkstra":
                    // For Dijkstra, endNode is optional - if not provided, it will find shortest paths to all nodes
                    result = dijkstraShortestPath(graphState.nodes, graphState.edges, startNode, endNode);
                    break;
                case "kruskal":
                    result = kruskalMST(graphState.nodes, graphState.edges);
                    break;
                case "prim":
                    result = primMST(graphState.nodes, graphState.edges);
                    break;
                case "connected":
                    result = findConnectedComponents(graphState.nodes, graphState.edges);
                    break;
                case "scc":
                    result = findStronglyConnectedComponents(graphState.nodes, graphState.edges);
                    break;
                default:
                    console.error(`Unknown algorithm: ${algo}`);
                    return;
            }

            setAlgorithmSteps(result.steps);
            setCurrentStep(0);
            // Update visualization with first step
            if (result.steps.length > 0) {
                updateVisualizationState(result.steps[0].stepNumber);
            }
            // If there's only one step, mark it as completed immediately
            if (result.steps.length === 1) {
                setVisitedNodes(new Set(result.steps[0].visitedNodes || []));
            }

        } catch (error) {
            alert(`Error running algorithm: ${error instanceof Error ? error.message : 'Unknown error'}`);
            console.error('Error running algorithm:', error);
        }
    }, [selectedAlgorithm, startNode, endNode, graphState.nodes, graphState.edges]);

    const currentStepData = algorithmSteps[currentStep] || { stepNumber: 0, description: 'No step data', visitedNodes: [], dataStructures: {} };
  
    // Get pseudocode for the current algorithm
    const pseudocode = getPseudocodeForAlgorithm(selectedAlgorithm);
    const activeLineNumbers = currentStepData.pseudocodeLines || [];
    
    return (
        <div className="container mx-auto px-2 py-8">
            <div className="mb-2">
                <h1 className="text-3xl font-bold mb-2">Graph Algorithm Visualizer</h1>
                <p className="text-muted-foreground">
                    Select an algorithm, create a graph, and visualize how it works step by step. 
                </p>
                
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
                {/* Left Column - Graph and Controls */}
                <div className="lg:col-span-3 ">
                    {/* Graph Canvas */}
                    <div className="h-[500px] bg-white p-4 rounded-lg border border-gray-200">
                        <GraphVisualizer
                            onGraphStateChange={handleGraphStateChange}
                            initialNodes={graphState.nodes}
                            initialEdges={graphState.edges}
                            visitedNodes={visitedNodes}
                            currentNodes={currentNodes}
                            highlightedEdges={highlightedEdges}
                        />
                    </div>
                    {/* Controls */}
                    <div className="w-full bg-white p-4 rounded-lg border border-gray-200">
                        <h5 className="text-lg font-medium mb-4">Visualization Controls</h5>
                        <div className="w-full flex items-center gap-2 p-2 bg-gray-50 rounded-lg flex-wrap">
                            <Button variant="outline" size="icon" onClick={handleStepBackward} disabled={currentStep === 0}>
                                <StepBack className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleRunAlgorithm(selectedAlgorithm)}
                                disabled={!startNode || !selectedAlgorithm}
                                className="bg-blue-100 hover:bg-blue-200"
                            >
                                {isPlaying ? (
                                    <Pause className="h-4 w-4" />
                                ) : (
                                    <Play className="h-4 w-4" />
                                )}
                            </Button>
                            <Button variant="outline" size="icon" onClick={handleStepForward} disabled={currentStep >= algorithmSteps.length - 1}>
                                <StepForward className="h-4 w-4" />
                            </Button>
                            <Button 
                                variant="outline" 
                                size="icon" 
                                onClick={handleRestart} 
                                title="Restart" 
                                disabled={algorithmSteps.length === 0}
                            >
                                <RotateCcw className="h-4 w-4" />
                            </Button>
                            
                            <div className="w-full md:w-48">
                                <Select value={selectedAlgorithm} onValueChange={handleAlgorithmSelect}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select algorithm" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(ALGORITHMS).map(([id, algo]) => (
                                            <SelectItem key={id} value={id}>
                                                {algo.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div >
                                <Select value={startNode} onValueChange={handleStartNodeChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Start node" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {graphState.nodes.map((node: GraphNode) => (
                                            <SelectItem key={node.id} value={node.id}>
                                                {node.label || `Node ${node.id}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {(ALGORITHMS as Record<string, { requiresEndNode: boolean }>)[selectedAlgorithm]?.requiresEndNode && (
                                <div >
                                    <Select value={endNode} onValueChange={handleEndNodeChange} disabled={!handleEndNodeChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="End node" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {graphState.nodes
                                                .filter((node: GraphNode) => node.id !== startNode)
                                                .map((node: GraphNode) => (
                                                    <SelectItem key={node.id} value={node.id}>
                                                        {node.label || `Node ${node.id}`}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                    </div>

                    
                </div>

                {/* Right Column - Algorithm Progress */}
                <div className="lg:col-span-2">
                        <div>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Algorithm Progress</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div>
                                        <div className="text-sm font-medium mb-2 ">
                                            Current Step: {currentStep + 1} of {algorithmSteps.length || 1}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400 p-2 bg-gray-50 dark:bg-gray-800">
                                            {algorithmSteps[currentStep]?.description || 'No step description available'}
                                            {algorithmSteps[currentStep]?.pseudocodeLines && algorithmSteps[currentStep]?.pseudocodeLines.length > 0 && (
                                                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                    Pseudocode lines: {algorithmSteps[currentStep]?.pseudocodeLines.join(', ')}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Queue Visualization */}
                                    {algorithmSteps[currentStep]?.dataStructures?.queue && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium mb-2">Queue</div>
                                            <div className="flex flex-wrap gap-2 min-h-8">
                                                {algorithmSteps[currentStep]?.dataStructures.queue.map((nodeId: string) => (
                                                    <div
                                                        key={`queue-${nodeId}`}
                                                        className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 px-3 py-1 rounded-full text-sm"
                                                    >
                                                        {graphState.nodes.find((n: GraphNode) => n.id === nodeId)?.label || nodeId}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Visited Nodes */}
                                    {algorithmSteps[currentStep]?.visitedNodes && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium mb-2">Visited Nodes</div>
                                            <div className="flex flex-wrap gap-2">
                                                {algorithmSteps[currentStep]?.visitedNodes.map((nodeId: string) => (
                                                    <div
                                                        key={`visited-${nodeId}`}
                                                        className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 px-3 py-1 rounded-full text-sm"
                                                    >
                                                        {graphState.nodes.find((n: GraphNode) => n.id === nodeId)?.label || nodeId}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Current Node */}
                                    {algorithmSteps[currentStep]?.currentNode && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium">Current Node</div>
                                            <div className="flex items-center gap-2">
                                                <div className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100 px-3 py-1 rounded-full text-sm">
                                                    {graphState.nodes.find((n: GraphNode) => n.id === algorithmSteps[currentStep]?.currentNode)?.label || algorithmSteps[currentStep]?.currentNode}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Distances */}
                                    {algorithmSteps[currentStep]?.dataStructures?.distances && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium mb-2">Distances</div>
                                            <div className="flex gap-2">
                                                {Object.entries(algorithmSteps[currentStep]?.dataStructures.distances || {}).map(([nodeId, distance]) => (
                                                    <div key={`dist-${nodeId}`} className="flex items-center gap-2">
                                                        <span className="text-sm font-mono">
                                                            {graphState.nodes.find((n: GraphNode) => n.id === nodeId)?.label || nodeId}:
                                                        </span>
                                                        <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 px-2 py-1 rounded text-sm">
                                                            {distance === Infinity ? '∞' : String(distance)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Predecessors */}
                                    {algorithmSteps[currentStep]?.dataStructures?.predecessors && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium mb-2">Predecessors</div>
                                            <div className="flex gap-2">
                                                {Object.entries(algorithmSteps[currentStep]?.dataStructures.predecessors || {}).map(([nodeId, predecessorValue]) => {
                                                    const predecessorLabel = !predecessorValue || predecessorValue === null
                                                        ? 'None'
                                                        : (graphState.nodes.find((n: GraphNode) => n.id === predecessorValue)?.label || String(predecessorValue));

                                                    return (
                                                        <div key={`pred-${nodeId}`} className="flex items-center gap-2">
                                                            <span className="text-sm font-mono">
                                                                {graphState.nodes.find((n: GraphNode) => n.id === nodeId)?.label || nodeId} ←
                                                            </span>
                                                            <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100 px-2 py-1 rounded text-sm">
                                                                {predecessorLabel}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Node Colors (for DFS) */}
                                    {algorithmSteps[currentStep]?.dataStructures?.colors && (
                                        <div className="border-t pt-4 mt-4">
                                            <div className="text-sm font-medium mb-2">Node States</div>
                                            <div className="flex gap-2">
                                                {Object.entries(algorithmSteps[currentStep]?.dataStructures.colors || {}).map(([nodeId, color]) => {
                                                    const colorState = String(color);
                                                    let bgColor = 'bg-gray-100 dark:bg-gray-800';
                                                    let textColor = 'text-gray-800 dark:text-gray-100';

                                                    if (colorState === 'GRAY') {
                                                        bgColor = 'bg-gray-300 dark:bg-gray-600';
                                                    } else if (colorState === 'BLACK') {
                                                        bgColor = 'bg-black dark:bg-gray-900';
                                                        textColor = 'text-white dark:text-gray-300';
                                                    }

                                                    return (
                                                        <div key={`color-${nodeId}`} className="flex items-center gap-2">
                                                            <span className="text-sm font-mono">
                                                                {graphState.nodes.find((n: GraphNode) => n.id === nodeId)?.label || nodeId}:
                                                            </span>
                                                            <span className={`${bgColor} ${textColor} px-2 py-1 rounded text-sm capitalize`}>
                                                                {String(colorState).toLowerCase()}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div></div>
                        
                        <div className="lg:col-span-2" >  
                <Card>
              <CardHeader>
                <CardTitle>Pseudocode</CardTitle>
              </CardHeader>
              <CardContent>
                <PseudocodePanel 
                  pseudocode={pseudocode}
                  activeLineNumbers={activeLineNumbers}
                />
                </CardContent>
                </Card>
          
                </div> 
                     
            </div>
            <div className="mt-8">
                <AlgorithmStepTable
                    steps={algorithmSteps}
                    currentStep={currentStep}
                    onStepClick={
                        (step: number) => {
                            if (step < 0 || step >= algorithmSteps.length) return;
                            if (algorithmSteps[step]) {
                                setCurrentStep(step);
                            }
                        }
                    }
                    nodes={graphState.nodes} 
                />
                    </div>
            </div>
       
    );
}
