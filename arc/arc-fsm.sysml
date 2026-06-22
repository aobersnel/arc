package ArcLifecycleFSM {
    import ScalarValues::*;

    // =========================================================================
    // 1. Definition of State Machine Triggers / Signals (Events)
    // =========================================================================
    attribute def Event {
        attribute timestamp : String;
    }
    
    attribute def CreateEvent :> Event;
    attribute def StartEvent :> Event;
    attribute def SuspendEvent :> Event;
    attribute def ResumeEvent :> Event;
    attribute def CompleteEvent :> Event;
    attribute def FailEvent :> Event {
        attribute failure_reason : String;
    }

    // =========================================================================
    // 2. State Machine Definition: ArcLifecycleFSM
    // =========================================================================
    state def ArcLifecycleFSM {
        
        // Initial Entry Point (Implicit Start)
        entry state Initial;
        
        // State: Created
        state Created {
            entry; do; exit;
        }
        
        // State: Active (When missions are actively executing)
        state Active {
            entry; do; exit;
        }
        
        // State: Suspended (When run is paused/halted by operator)
        state Suspended {
            entry; do; exit;
        }
        
        // State: Completed (Successful terminal state)
        state Completed {
            entry;
        }
        
        // State: Failed (Abnormal terminal state)
        state Failed {
            entry;
            attribute failure_details : String;
        }

        // =====================================================================
        // Transitions between states
        // =====================================================================
        
        // Initial transition on creation
        transition t_init 
            first Initial 
            accept CreateEvent 
            then Created;
            
        // Activating the Arc
        transition t_start 
            first Created 
            accept StartEvent 
            then Active;
            
        // Suspending execution (e.g., operator manual pause)
        transition t_suspend 
            first Active 
            accept SuspendEvent 
            then Suspended;
            
        // Resuming execution from suspension
        transition t_resume 
            first Suspended 
            accept ResumeEvent 
            then Active;
            
        // Arc completes successfully (all missions successfully resolved)
        transition t_complete 
            first Active 
            accept CompleteEvent 
            then Completed;
            
        // Arc failures (e.g., mission error, timeout)
        transition t_fail_active 
            first Active 
            accept FailEvent 
            then Failed;
            
        transition t_fail_suspended 
            first Suspended 
            accept FailEvent 
            then Failed;
    }
}
