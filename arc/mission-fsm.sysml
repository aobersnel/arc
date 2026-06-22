package MissionLifecycleFSM {
    import ScalarValues::*;

    // =========================================================================
    // 1. Definition of Mission State Machine Triggers / Signals (Events)
    // =========================================================================
    attribute def MissionEvent {
        attribute timestamp : String;
        attribute operator_id : String;
    }
    
    attribute def PlanEvent :> MissionEvent;
    attribute def ReadyEvent :> MissionEvent; // Triggered when all upstream prerequisites are satisfied
    attribute def StartEvent :> MissionEvent; // Triggered when task starts execution
    attribute def BlockEvent :> MissionEvent {
        attribute blocking_issue : String;    // Holds detail of why the task is blocked
    }
    attribute def ResolveEvent :> MissionEvent; // Triggered when blocking issue is cleared
    attribute def CompleteEvent :> MissionEvent;
    attribute def FailEvent :> MissionEvent {
        attribute error_code : String;
        attribute error_message : String;
    }

    // =========================================================================
    // 2. State Machine Definition: MissionLifecycleFSM
    // =========================================================================
    state def MissionLifecycleFSM {
        
        // Initial Entry Point
        entry state Initial;
        
        // State: Planned (Awaiting upstream dependencies to finish)
        state Planned;
        
        // State: Ready (Upstreams completed; waiting to be scheduled or claimed)
        state Ready;
        
        // State: Running (Task actively executing)
        state Running;
        
        // State: Blocked (Halted due to blockages, pending manual or automated resolution)
        state Blocked {
            attribute blocking_issue_log : String;
        }
        
        // State: Completed (Successful terminal state)
        state Completed;
        
        // State: Failed (Unrecoverable fatal state)
        state Failed {
            attribute error_details : String;
        }

        // =====================================================================
        // Transitions between states
        // =====================================================================
        
        // Initial transition on creation
        transition t_init 
            first Initial 
            accept PlanEvent 
            then Planned;
            
        // Upstream dependencies are satisfied; task becomes Ready
        transition t_ready 
            first Planned 
            accept ReadyEvent 
            then Ready;
            
        // Task starts running
        transition t_start 
            first Ready 
            accept StartEvent 
            then Running;
            
        // Task hits a roadblock while running
        transition t_block 
            first Running 
            accept BlockEvent 
            then Blocked;
            
        // Roadblock is resolved; task returns to Ready
        transition t_resolve 
            first Blocked 
            accept ResolveEvent 
            then Ready;
            
        // Task completes successfully
        transition t_complete 
            first Running 
            accept CompleteEvent 
            then Completed;
            
        // Task encounters an unrecoverable failure during execution
        transition t_fail_running 
            first Running 
            accept FailEvent 
            then Failed;
            
        // Task is aborted or marked failed while blocked
        transition t_fail_blocked 
            first Blocked 
            accept FailEvent 
            then Failed;
    }
}
