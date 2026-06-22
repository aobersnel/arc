package MissionEntity {
    import ScalarValues::*;

    // =========================================================================
    // Core First-Class Entity Definition: Mission
    // =========================================================================

    // Mission Execution Lifecycle States
    enum def MissionLifecycleState {
        Planned;
        Ready;
        Running;
        Blocked;
        Completed;
        Failed;
    }

    // Abstract definition of a Mission (reusable tree node)
    action def Mission {
        // Metadata properties
        attribute name : String;
        attribute description : String;
        
        // State & Progress tracking
        attribute current_state : MissionLifecycleState;
        attribute progress : Real; // 0.0 to 100.0 percent
        attribute is_critical : Boolean;

        // Value Tracking
        attribute banked_value : Real; // Immediate value realized upon completion
        attribute staked_value : Real; // Scaffolding value requiring subsequent completion to realize
        
        // Tree nesting: A mission can compose sub-missions recursively
        composite action sub_missions : Mission[*];
    }
}
