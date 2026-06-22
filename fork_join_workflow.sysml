package ParallelIngestionPipeline {
    action def ProcessData {
        action ingest {
            out data_raw;
        }
        
        // Downstream parallel validation actions
        action validate_format {
            in data_raw;
            out format_ok;
        }
        action virus_scan {
            in data_raw;
            out scan_ok;
        }
        
        // Final joining action
        action store {
            in format_ok;
            in scan_ok;
        }
        
        // Fork: Ingestion outputs routing to both validator and scanner
        flow ingest.data_raw to validate_format.data_raw;
        flow ingest.data_raw to virus_scan.data_raw;
        
        // Join: Both validation results flowing to the final store
        flow validate_format.format_ok to store.format_ok;
        flow virus_scan.scan_ok to store.scan_ok;
    }
}
