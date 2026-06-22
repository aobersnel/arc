package QueryASTSystem {
    import ScalarValues::*;

    // =========================================================================
    // Tier 1: The AST Schema (The Meta-Architecture of our Parser)
    // =========================================================================
    // This defines what AST Nodes, ActionNodes, and FlowEdges are at a structural level.
    
    // Abstract base definition of any parsed AST Node
    attribute def ASTNode {
        attribute node_id : String;
    }

    // AST Action Node (represents a parsed action block in memory)
    attribute def ActionNode :> ASTNode {
        attribute action_name : String;
        attribute inputs : String[*];
        attribute outputs : String[*];
        composite attribute sub_actions : ActionNode[*]; // Supports nested/recursive composite actions
    }

    // AST Flow Edge (represents a parsed connection/edge in memory)
    attribute def FlowEdge :> ASTNode {
        attribute from_node : String;
        attribute from_port : String;
        attribute to_node : String;
        attribute to_port : String;
    }

    // Abstract definition of the SysMLParser AST container
    part def SysMLParserAST {
        attribute parsed_filepath : String;
        attribute package_name : String;
        
        // Structured collection of AST nodes
        composite attribute actions : ActionNode[*];
        composite attribute flows : FlowEdge[*];
    }
}


