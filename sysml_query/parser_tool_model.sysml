package ParserToolSystem {
    import ScalarValues::*;
    
    // =========================================================================
    // The SysMLParser Class (Models the structural state and behaviors of our Python class)
    // =========================================================================
    part def SysMLParser {
        // State (Class attributes and internal variables)
        attribute filepath : String;
        attribute package_name : String;
        
        // Parser data structures:
        attribute actions_ast : String;      // Dictionary/AST representation of actions
        attribute flat_actions_map : String; // Flattened qualified path dictionary map
        attribute flows_list : String[*];     // List of fully qualified (source, dest) flows
        
        // =====================================================================
        // Methods (Procedural behaviors inside the class modeled as action contracts)
        // =====================================================================
        
        // 1. find_matching_brace(text, start_index)
        action find_matching_brace {
            in attribute text : String;
            in attribute start_index : Integer;
            out attribute matching_index : Integer;
            
            // Contract: Scans sequentially starting at start_index, tracking curly braces.
            // Postcondition: Returns the index of matching close brace, or -1 if unbalanced.
        }
        
        // 2. parse_actions_and_flows(text, current_path)
        action parse_actions_and_flows {
            in attribute text : String;
            in attribute current_path : String[*];
            out attribute sub_actions : String;
            out attribute sub_flows : String[*];
            out attribute local_inputs : String[*];
            out attribute local_outputs : String[*];
            
            // Contract: Recursively parses blocks matching action/composite headers.
            // Filters out sub-actions from local_text before parsing local ports/flows.
        }
        
        // 3. parse()
        action parse {
            // Contract: Orchestrator method called on init.
            // Reads 'filepath', extracts definition body, and runs recursive parsing.
        }
        
        // 4. list_actions()
        action list_actions {
            // Contract: Prints actions and their input/output ports with nested indentation.
        }
        
        // 5. list_flows()
        action list_flows {
            // Contract: Prints all qualified flows to standard output.
        }
        
        // 6. validate()
        action validate {
            out attribute isValid : Boolean;
            
            // Contract: Evaluates flows against flat actions map with fallback implicit default ports.
        }
        
        // 7. Traversal APIs
        action get_start_actions {
            out attribute start_nodes : String[*];
        }
        action get_successors {
            in attribute action_name : String;
            out attribute successor_nodes : String[*];
        }
        action get_predecessors {
            in attribute action_name : String;
            out attribute predecessor_nodes : String[*];
        }
        
        // 8. export_json()
        action export_json {
            out attribute json_payload : String;
        }
    }
    
    // =========================================================================
    // The CLI Script Entrypoint Execution Flow (Models the if __name__ == "__main__": block)
    // =========================================================================
    action def CLIEntrypoint {
        in attribute sys_args : String[*];
        
        action parseCommandLineArgs {
            in attribute args : String[*];
            out attribute command : String;
            out attribute file_path : String;
            out attribute action_arg : String;
        }
        
        action instantiateParser {
            in attribute path : String;
            out attribute parser_instance : SysMLParser;
        }
        
        action executeCommand {
            in attribute cmd : String;
            in attribute arg_val : String;
            in attribute parser : SysMLParser;
        }
        
        // Flow routing inside our script execution:
        flow sys_args to parseCommandLineArgs.args;
        flow parseCommandLineArgs.file_path to instantiateParser.path;
        flow parseCommandLineArgs.command to executeCommand.cmd;
        flow parseCommandLineArgs.action_arg to executeCommand.arg_val;
        flow instantiateParser.parser_instance to executeCommand.parser;
    }
}
