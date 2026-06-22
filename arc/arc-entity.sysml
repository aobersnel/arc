package MetaArchitecture {
    import ScalarValues::*;
    import MissionEntity::Mission; // Import first-class Mission entity

    // =========================================================================
    // Core Entity Data Structures for the Arc Domain
    // =========================================================================

    // Arc Lifecycle States (Container level)
    enum def ArcLifecycleState {
        Created;
        Active;
        Suspended;
        Completed;
    }
    
    // Abstract definition of an Arc (reusable graph container)
    part def Arc {
        attribute arc_name : String;
        attribute current_state : ArcLifecycleState;
        
        // Root-level missions that are part of this Arc container
        composite action missions : Mission[*];
    }
}
