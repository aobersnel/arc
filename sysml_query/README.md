# SysML v2 Query CLI & Parser (TypeScript)

A custom, lightweight, token-efficient parser and query engine designed for agentic workflows to reason over SysML v2 architectural models.

## 📂 Directory Contents

*   **[query_ast_model.sysml](file:///home/aobersnel/arc/sysml_query/query_ast_model.sysml)**: The SysML v2 self-referential schema representing the AST structure and execution contracts of the parser tool itself.
*   **[parser_tool_model.sysml](file:///home/aobersnel/arc/sysml_query/parser_tool_model.sysml)**: The behavioral and structural class specifications of the parser tool.
*   **[sysml_query.ts](file:///home/aobersnel/arc/sysml_query.ts)**: The core executable TypeScript parser engine and CLI.

---

## 🛠 Features

1.  **Hierarchical Parsing**: Extracts nested `composite action` definitions to arbitrary depths using balanced brace tracking.
2.  **Lexical Scope Flow Mapping**: Qualifies relative internal action flows with their parent action namespaces (e.g., `engineering_pipeline.code_development`).
3.  **Asymmetric Read/Write Support**: Reads raw SysML v2 DSL directly (extremely token-dense for LLM context windows) and exports a highly structured, machine-readable AST as JSON.
4.  **Static Validation Loop**: Verifies that data flow routes match declared action inputs and outputs, with smart implicit fallback validations for high-level abstract architectures.
5.  **Step-by-step Execution Traversal**: High-speed shell APIs (`start`, `next`, `prev`) to drive external execution runners and state machines.

---

## 🚀 CLI Usage Guide

To run any query or validation, use the core CLI tool against any `.sysml` file:

```bash
npx ts-node sysml_query.ts <command> [arguments] <filepath>
```

### 1. Structural Queries

*   **List Actions**: Indents and groups nested actions recursively.
    ```bash
    npx ts-node sysml_query.ts list-actions arc/arc-class.sysml
    ```
*   **List Flows**: Lists data connections with fully qualified paths.
    ```bash
    npx ts-node sysml_query.ts list-flows arc/arc-class.sysml
    ```
*   **Show ASCII Graph**: Displays a simplified top-level sequential pipeline path.
    ```bash
    npx ts-node sysml_query.ts show workflow.sysml
    ```

### 2. State Machine Traversal

*   **Get Entrypoints**: Identifies actions with no incoming flows at root scope.
    ```bash
    npx ts-node sysml_query.ts start workflow.sysml
    ```
*   **Query Successors**: Returns a comma-separated list of downstream siblings.
    ```bash
    npx ts-node sysml_query.ts next <action_name> workflow.sysml
    ```
*   **Query Predecessors**: Returns a comma-separated list of upstream siblings.
    ```bash
    npx ts-node sysml_query.ts prev <action_name> workflow.sysml
    ```

### 3. Static Verification

*   **Validate Model Integrity**:
    ```bash
    npx ts-node sysml_query.ts validate arc/arc-class.sysml
    ```

### 4. Machine Export

*   **Export JSON AST**:
    ```bash
    npx ts-node sysml_query.ts export-json workflow.sysml
    ```

---

## 📐 Underlying AST Schema

The AST structure parsed by the tool matches the four-tier architectural system modeled in `query_ast_model.sysml`:

```mermaid
classDiagram
    class ASTNode {
        +String node_id
    }
    class ActionNode {
        +String action_name
        +String[] inputs
        +String[] outputs
        +ActionNode[] sub_actions
    }
    class FlowEdge {
        +String from_node
        +String from_port
        +String to_node
        +String to_port
    }
    class SysMLParserAST {
        +String parsed_filepath
        +String package_name
        +ActionNode[] actions
        +FlowEdge[] flows
    }
    ASTNode <|-- ActionNode
    ASTNode <|-- FlowEdge
    SysMLParserAST *-- ActionNode
    SysMLParserAST *-- FlowEdge
```
