package MissionArchetypes {
    import ScalarValues::*;
    import MissionEntity::Mission;
    import MissionEntity::MissionLifecycleState;

    // =========================================================================
    // Semantic Mission Archetypes for Agentic Workflows
    // =========================================================================

    // 1. Code Review Mission
    action def CodeReviewMission :> Mission {
        // Archetype Parameters
        attribute target_branch : String;
        attribute min_approvers : Integer;
        attribute require_clean_ci : Boolean;
        
        // Context Files / Schemas
        attribute pr_metadata_file : String;
        attribute review_report_file : String;

        // Embedded LLM Runbook / Instructions
        attribute agent_prompt : String = 
            "Analyze the pull request details and diff in the metadata file. " +
            "Perform a rigorous review of architectural alignment, security issues, " +
            "and style guide compliance. Record structural review logs and final approvals " +
            "in the review report file.";
    }

    // 2. Automated Security Scanning Mission
    action def SecurityScanMission :> Mission {
        // Archetype Parameters
        attribute scanner_tool : String; // e.g. "trivy", "semgrep", "snyk"
        attribute severity_threshold : String; // e.g. "high", "critical"
        
        // Context Files / Schemas
        attribute target_directory : String;
        attribute report_output_path : String;

        // Embedded LLM Runbook / Instructions
        attribute agent_prompt : String = 
            "Invoke the specified scanner tool targeting the workspace. Analyze the " +
            "result logs. If any vulnerabilities match or exceed the severity threshold, " +
            "flag the mission as Failed and provide a detailed mitigation recommendation.";
    }

    // 3. Deployment & Release Mission
    action def DeploymentMission :> Mission {
        // Archetype Parameters
        attribute target_environment : String; // e.g. "staging", "canary", "production"
        attribute deployment_strategy : String; // e.g. "blue-green", "rolling"
        
        // Context Files / Schemas
        attribute deploy_script_path : String;
        attribute validation_health_url : String;

        // Embedded LLM Runbook / Instructions
        attribute agent_prompt : String = 
            "Execute the deployment script targeting the specified environment. " +
            "Perform post-deployment health verification against the health URL. " +
            "If error codes are encountered, initiate automated rollback and notify operators.";
    }

    // 4. Automated Integration & End-to-End Testing Mission
    action def IntegrationTestMission :> Mission {
        // Archetype Parameters
        attribute test_suite : String;
        attribute code_coverage_minimum : Real;

        // Context Files / Schemas
        attribute test_results_path : String;

        // Embedded LLM Runbook / Instructions
        attribute agent_prompt : String = 
            "Run the end-to-end and integration test suites. Parse and verify coverage metrics " +
            "against the minimum percentage threshold. Generate structured test results on disk.";
    }
}
