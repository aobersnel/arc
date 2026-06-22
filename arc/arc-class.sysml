package ClassArchitecture {
    import ScalarValues::*;
    import MetaArchitecture::*; // Import Layer 1 Arc definitions
    import MissionEntity::*;    // Import Layer 1 Mission definitions

    // A specific Category/Class of Arc
    part def ProductReleaseArc :> Arc {
        action requirements : Mission {
            attribute name = "Requirements Gathering";
        }
        
        action engineering_pipeline : Mission {
            attribute name = "Engineering Pipeline";
            
            composite action code_development : Mission {
                attribute name = "Feature Development";
            }
            composite action code_review : Mission {
                attribute name = "Pull Request & Code Review";
            }
            composite action continuous_integration : Mission {
                attribute name = "CI Build & Unit Tests";
            }
            
            flow code_development to code_review;
            flow code_review to continuous_integration;
        }
        
        action deployment : Mission {
            attribute name = "Deploy & Release to Production";
        }
        
        flow requirements to engineering_pipeline;
        flow engineering_pipeline to deployment;
    }
}
