import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GraphCanvas } from "@/components/graph-canvas";
import GraphRepresentations from "@/components/graph-representations";
import { useGraph } from "@/hooks/use-graph";
import { Graph, GraphNode } from "@shared/schema";
import { GraphCodePanel } from "@/components/graph-code-panel";

export default function Home() {
    
    const [selectedTool, setSelectedTool] = useState<string>("select");
    const [edgeWeight, setEdgeWeight] = useState<number>(1);

    const { data: graphs } = useQuery<Graph[]>({
        queryKey: ["/api/graphs"],
    });

    const sampleGraph = graphs?.[0];

    const {
        graphState,
        addNode,
        removeNode,
        addEdge,
        selectNode,
        updateNodePosition,
        setGraphType,
        clearGraph,
        updateEdgeWeight,
    } = useGraph(sampleGraph?.nodes || [], sampleGraph?.edges || [], { selectedTool });


    const handleNodeClick = (node: GraphNode, event: MouseEvent) => {
        event.stopPropagation();
        
        if (selectedTool === 'add-edge') {
            if (graphState.selectedNodes.length === 0) {
                // First node selected for edge creation
                selectNode(node.id, false);
            } else if (graphState.selectedNodes.length === 1 && !graphState.selectedNodes.includes(node.id)) {
                // Second node selected, create edge
                const [source] = graphState.selectedNodes;
                addEdge(source, node.id, graphState.isWeighted ? edgeWeight : undefined);
                // Clear selection after creating edge
                selectNode(source, false);
            } else if (graphState.selectedNodes.includes(node.id)) {
                // Clicked on the same node, clear selection
                selectNode(node.id, false);
            }
        } else if (selectedTool === 'remove') {
            removeNode(node.id);
        } else if (selectedTool === 'select') {
            // In select mode, handle multi-select with ctrl/cmd key
            selectNode(node.id, event.ctrlKey || event.metaKey);
        } else {
            // For any other tool, just select the node
            selectNode(node.id, false);
        }
    };

    const handleCanvasClick = (x: number, y: number, event: MouseEvent) => {

        switch (selectedTool) {
            case "add-vertex":
                addNode(x, y);
                break;
            case "add-edge":
                if (graphState.selectedNodes.length === 2) {
                    const [source, target] = graphState.selectedNodes;
                    addEdge(source, target, graphState.isWeighted ? edgeWeight : undefined);
                }
                break;
            case "clear":
                clearGraph();
                break;

        }
    };
   

    const handleRemoveEdge = (edgeId: string) => {
        // Find the edge to get its source and target
        const edge = graphState.edges.find(e => e.id === edgeId);
        if (edge) {
            // Remove the edge by calling removeNode with the edge id
            removeNode(edgeId);
        }
    };
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 gap-6">

                {/* Main Content Area */}
                <div className="col-span-2 lg:col-span-9">
                    {/* Welcome Section */}
                    <div className="bg-gradient-to-br from-primary to-secondary rounded-xl p-8 mb-6 text-white">
                        <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 items-center">
                            <div>
                                <h2 className="text-3xl font-bold mb-4">Graph Interactively</h2>
                                <p className="text-primary-100 mb-6 leading-relaxed">
                                    Learn fundamental graph algorithms through hands-on visualization and step-by-step demonstrations.
                                    Explore different graph representations and understand complexity analysis.
                                </p>

                            </div>

                        </div>
                    </div>

                    {/* Interactive Graph Section */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6" style={{ minHeight: '600px' }}>
                        {/* Graph Canvas */}
                        <div className="xl:col-span-2 space-y-6">
                           
                                <h1 className="text-3xl font-bold mb-2">Graph Algorithm Visualizer</h1>
                             
                            <div className="bg-white rounded-lg shadow-sm p-2" style={{ border: '2px solid #e5e7eb' }}>
                                <div className="flex flex-col">
                                    <GraphCanvas
                                        nodes={graphState.nodes}
                                        edges={graphState.edges}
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
                                        onGraphTypeChange={setGraphType}
                                        onClearGraph={clearGraph}
                                        onUpdateEdge={updateEdgeWeight}
                                        onRemoveEdge={handleRemoveEdge} />

                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6">


                                {/* Graph Representations */}
                                <div className="bg-white rounded-lg shadow-sm p-4">
                                    <h3 className="text-lg font-semibold mb-4">Graph Representations</h3>
                                    <GraphRepresentations
                                        nodes={graphState.nodes}
                                        edges={graphState.edges}
                                        isDirected={graphState.isDirected}
                                        isWeighted={graphState.isWeighted}
                                    />
                                </div>
                            </div>
                        </div>
                        {/* Graph Code Panel */}
                        <div className="bg-white rounded-lg shadow-sm p-4">
                            <GraphCodePanel
                                nodes={graphState.nodes}
                                edges={graphState.edges}
                                isWeighted={graphState.isWeighted}
                            />
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
}
