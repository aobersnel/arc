package IngestionPipeline {
    action def ProcessData {
        action ingest {
            out data_raw;
        }
        action validate {
            in data_raw;
            out data_validated;
        }
        action store {
            in data_validated;
        }
        
        flow ingest.data_raw to validate.data_raw;
        flow validate.data_validated to store.data_validated;
    }
}
