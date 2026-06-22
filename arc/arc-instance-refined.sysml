package RefinedInstanceArchitecture {
    import ScalarValues::*;
    import MetaArchitecture::*;
    import MissionEntity::*;
    import MissionArchetypes::*;

    // =========================================================================
    // Refined, Self-Describing Execution Run with High Information Density
    // =========================================================================
    individual part release_v2_4_run : Arc {
        attribute arc_name = "Release v2.4.0 Production Rollout (Refined)";
        attribute current_state = ArcLifecycleState::Active;

        // 1. Initial requirements gathering (standard Mission)
        action requirements : Mission {
            attribute name = "Requirements Gathering";
            attribute current_state = MissionLifecycleState::Completed;
            attribute progress = 100.0;
            
            // Value tracking
            attribute banked_value = 10.0;
            attribute staked_value = 40.0; // Unlocked when design/engineering finishes
        }

        // 2. Composed Engineering Pipeline containing specialized archetypes
        action engineering_pipeline : Mission {
            attribute name = "Engineering Pipeline";
            attribute current_state = MissionLifecycleState::Running;
            attribute progress = 45.0;
            
            attribute banked_value = 0.0;
            attribute staked_value = 0.0;

            // Specialized Security Scanning Mission
            composite action security_scan : SecurityScanMission {
                attribute name = "Security Scan (Semgrep)";
                attribute current_state = MissionLifecycleState::Completed;
                attribute progress = 100.0;
                
                // Value tracking
                attribute banked_value = 20.0; // Immediate security clearance value
                attribute staked_value = 0.0;

                attribute scanner_tool = "semgrep";
                attribute severity_threshold = "high";
                attribute target_directory = "./src";
                attribute report_output_path = "scratch/semgrep_report.json";
            }

            // Specialized Code Review Mission
            composite action pr_review : CodeReviewMission {
                attribute name = "Pull Request & Code Review";
                attribute current_state = MissionLifecycleState::Running;
                attribute progress = 35.0;
                
                // Value tracking
                attribute banked_value = 15.0; // Immediate approval/scaffolding progress value
                attribute staked_value = 60.0; // Heavy value staked; only realized once deployed to prod!

                attribute target_branch = "main";
                attribute min_approvers = 2;
                attribute require_clean_ci = true;
                attribute pr_metadata_file = "scratch/pr_782.json";
                attribute review_report_file = "scratch/review_pr_782.md";
            }

            // Specialized Test Mission
            composite action integration_tests : IntegrationTestMission {
                attribute name = "Integration & E2E Testing";
                attribute current_state = MissionLifecycleState::Planned;
                
                // Value tracking
                attribute banked_value = 25.0; // Immediate quality feedback value
                attribute staked_value = 0.0;

                attribute test_suite = "e2e-chrome";
                attribute code_coverage_minimum = 80.0;
                attribute test_results_path = "scratch/e2e_results.json";
            }

            flow security_scan to pr_review;
            flow pr_review to integration_tests;
        }

        // 3. Specialized Production Deployment Mission
        action deployment : DeploymentMission {
            attribute name = "Deploy & Release to Production";
            attribute current_state = MissionLifecycleState::Planned;
            
            // Value tracking
            attribute banked_value = 100.0; // Immediate business release value
            attribute staked_value = 0.0; // Claims/realizes the 100.0 aggregate staked points of earlier runs!

            attribute target_environment = "production";
            attribute deployment_strategy = "rolling";
            attribute deploy_script_path = "scripts/deploy_prod.sh";
            attribute validation_health_url = "https://api.lyric.app/health";
        }

        flow requirements to engineering_pipeline;
        flow engineering_pipeline to deployment;
    }
}
