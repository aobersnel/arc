package InstanceArchitecture {
    import ScalarValues::*;
    import MetaArchitecture::ArcLifecycleState;
    import ClassArchitecture::*; // Import Layer 2 definition

    // An individual, physical execution run of the Class of Arc
    individual part release_v2_4_run : ProductReleaseArc {
        attribute arc_name = "Release v2.4.0 Production Rollout";
        attribute current_state = ArcLifecycleState::Active;
        
        attribute startTime = "2026-06-22T01:36:00Z";
        attribute operatorsCount = 4;
        
        snapshot state_at_t0 {
            // current_state was Created
        }
    }
}
