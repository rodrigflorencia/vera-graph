import { useState, useCallback, useEffect } from 'react';
import { GraphNode, AlgorithmStep, GraphEdge } from "@shared/schema";
import { useGraph } from "@/hooks/use-graph";
import { GraphCanvas } from "./graph-canvas";

interface GraphVisualizerProps {
    initialNodes?: GraphNode[];
    initialEdges?: GraphEdge[];
    highlightedEdges?: ReadonlySet<string>;
    visitedNodes?: ReadonlySet<string>;
    currentNodes?: ReadonlySet<string>;
    highlightedNodes?: ReadonlySet<string>;
    onGraphStateChange: (state: any) => void;
}

export function GraphVisualizer({
    initialNodes = [],
    initialEdges = [],
    highlightedEdges = new Set<string>(),
    visitedNodes = new Set<string>(),
    currentNodes = new Set<string>(),
    highlightedNodes = new Set<string>(),
    onGraphStateChange
}: Readonly<GraphVisualizerProps>) {
    const [selectedTool, setSelectedTool] = useState<string>("select");
    const [edgeWeight, setEdgeWeight] = useState<number>(1);

    
    const {
        graphState,
        addNode,
        removeNode,
        addEdge,
        selectNode,
        updateNodePosition,
        setGraphType,
        clearGraph,
    } = useGraph(initialNodes, initialEdges, { selectedTool });

    // Notify parent component of graph state changes
    useEffect(() => {
        onGraphStateChange({
            nodes: graphState.nodes,
            edges: graphState.edges,
            isWeighted: graphState.isWeighted,
            isDirected: graphState.isDirected,
            selectedNodes: graphState.selectedNodes,

        });
    }, [graphState, onGraphStateChange]);


    // Handle graph type changes (directed/weighted toggle)
    const handleGraphTypeChange = useCallback((isDirected: boolean, isWeighted: boolean) => {
        // If weighted is being turned off, remove all edge weights
        if (graphState.isWeighted && !isWeighted) {
            const updatedEdges = graphState.edges.map(edge => ({
                ...edge,
                weight: undefined
            }));
            
            // Update the graph state with unweighted edges
            graphState.edges = updatedEdges;
            
            // Notify parent component of the change
            onGraphStateChange({
                nodes: graphState.nodes,
                edges: updatedEdges,
                isWeighted: false,
                isDirected: isDirected,
                selectedNodes: graphState.selectedNodes,
            });
        }
        
        // Update the graph type
        setGraphType(isDirected, isWeighted);
    }, [graphState, setGraphType, onGraphStateChange]);


    return (
        <div className="grid grid-cols-1 xl:grid-cols-1 gap-6 mb-6" style={{ minHeight: '600px' }}>
            <div className="bg-white rounded-lg shadow-sm p-2 w-full h-[450px]" style={{ border: '2px solid #e5e7eb' }}>
                <div className="flex h-[450px]">
                    <GraphCanvas
                        nodes={graphState.nodes}
                        edges={graphState.edges}
                        highlightedNodes={highlightedNodes}
                        visitedNodes={visitedNodes}
                        currentNodes={currentNodes}
                        highlightedEdges={highlightedEdges}

                        onNodeClick={handleNodeClick}
                        onCanvasClick={handleCanvasClick}
                        onNodeDrag={updateNodePosition}
                        selectedTool={selectedTool}
                        isDirected={graphState.isDirected}
                        isWeighted={graphState.isWeighted}
                        selectedNodes={graphState.selectedNodes || []}
                        onToolSelect={setSelectedTool}
                        currentWeight={edgeWeight}
                        onWeightChange={setEdgeWeight}
                        onGraphTypeChange={handleGraphTypeChange}
                        onClearGraph={handleClearGraph}
                        onUpdateEdge={(edgeId: string, weight: number) => {
                            console.log('Updating edge:', edgeId, 'weight:', weight);
                            // Find the edge and update its weight
                            const edgeIndex = graphState.edges.findIndex(e => e.id === edgeId);
                            if (edgeIndex !== -1) {
                                // Create a new edges array with the updated edge
                                const updatedEdges = [...graphState.edges];
                                updatedEdges[edgeIndex] = {
                                    ...updatedEdges[edgeIndex],
                                    weight: weight
                                };
                                
                                // Update the graph state with the new edges
                                // This will trigger a re-render with the updated weight
                                graphState.edges = updatedEdges;
                                
                                // Notify parent component of the change
                                onGraphStateChange({
                                    nodes: graphState.nodes,
                                    edges: updatedEdges,
                                    isWeighted: graphState.isWeighted,
                                    isDirected: graphState.isDirected,
                                    selectedNodes: graphState.selectedNodes,
                                });
                            }
                        }}
                        onRemoveEdge={handleRemoveEdge}
                    />
                </div>
            </div>
        </div>
    );
};
