// Node states and their corresponding colors
export const NODE_STATES = {
    "DEFAULT": {
        fill: '#3b82f6',      // Blue-500
        stroke: '#1d4ed8',    // Blue-700
        text: '#ffffff'       // White
    },
    "default": {
        fill: '#3b82f6',      // Blue-500
        stroke: '#1d4ed8',    // Blue-700
        text: '#ffffff'       // White
    },
    "visited": {
        fill: '#10b981',      // Emerald-500
        stroke: '#047857',    // Emerald-700
        text: '#ffffff'       // White
    },
    "VISITED": {
        fill: '#10b981',      // Emerald-500
        stroke: '#047857',    // Emerald-700
        text: '#ffffff'       // White
    },
    "CURRENT": {
        fill: '#f59e0b',      // Amber-500
        stroke: '#d97706',    // Amber-600
        text: '#ffffff'       // White
    },
    "current": {
        fill: '#f59e0b',      // Amber-500
        stroke: '#d97706',    // Amber-600
        text: '#ffffff'       // White
    },
    "HIGHLIGHTED": {
        fill: '#ec4899',      // Pink-500
        stroke: '#db2777',    // Pink-600
        text: '#ffffff'       // White
    },
    "highlighted": {
        fill: '#ec4899',      // Pink-500
        stroke: '#db2777',    // Pink-600
        text: '#ffffff'       // White
    },
    "SELECTED": {
        fill: '#8b5cf6',      // Violet-500
        stroke: '#7c3aed',    // Violet-600
        text: '#ffffff'       // White
    },
    "selected": {
        fill: '#8b5cf6',      // Violet-500
        stroke: '#7c3aed',    // Violet-600
        text: '#ffffff'       // White
    }
};

export type NodeState = keyof typeof NODE_STATES;
