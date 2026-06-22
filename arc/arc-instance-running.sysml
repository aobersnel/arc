package InstanceArchitecture {
    import ScalarValues::*;
    import MetaArchitecture::*;
    import MissionEntity::*;

    // =========================================================================
    // Active Execution Instance of ProductReleaseArc with Live Statuses
    // =========================================================================
    individual part release_v2_4_run {
        attribute arc_name = "Release v2.4.0 Production Rollout";
        attribute current_state = ArcLifecycleState::Active;

        action requirements : Mission {
            attribute name = "Requirements Gathering";
            attribute current_state = MissionLifecycleState::Completed;
            attribute progress = 100.0;
        }

        action engineering_pipeline : Mission {
            attribute name = "Engineering Pipeline";
            attribute current_state = MissionLifecycleState::Running;
            attribute progress = 45.0;

            composite action code_development : Mission {
                attribute name = "Feature Development";
                attribute current_state = MissionLifecycleState::Completed;
                attribute progress = 100.0;
            }
            composite action code_review : Mission {
                attribute name = "Pull Request & Code Review";
                attribute current_state = MissionLifecycleState::Running;
                attribute progress = 35.0;
            }
            composite action continuous_integration : Mission {
                attribute name = "CI Build & Unit Tests";
                attribute current_state = MissionLifecycleState::Planned;
            }
        }

        action deployment : Mission {
            attribute name = "Deploy & Release to Production";
            attribute current_state = MissionLifecycleState::Planned;
        }
    }
}
