# ArcCtl CLI Tool & Value-Realization Guide

`arcctl` is a high-performance, type-safe command-line tree visualizer and domain orchestrator for **Arcs and Missions**. It is synthesized directly from SysML v2 behavioral specifications and parses your model files dynamically on the fly.

This guide explains the underlying value-realization modeling, usage instructions, and visual output columns.

---

## 1. Domain Concepts: Arcs & Missions

In this meta-architecture, execution workflows are modeled as a hierarchical dependency graph:
* **Arc (Container)**: Represents an interconnected, multi-dimensional graph of work units.
* **Mission (Task Node)**: A first-class, composable execution node that can recursively nest sub-missions.

### The Value-Delivery Ledger
To help Agentic LLMs prioritize bottlenecks and assess risks, every Mission carries an explicit value profile:
1. **Direct Banked Value**: The intrinsic, immediate value realized upon completing this specific mission (e.g., implementing a feature, shipping an optimization).
2. **Derived Staked Value**: The investment in future value. This is calculated dynamically by traversing the dependency flow network. It is the sum of the direct banked values of all downstream successor nodes that cannot be completed unless this mission is completed first.
3. **Realized Staked Value**: The portion of the staked value that has successfully been unlocked because the respective downstream dependent nodes have reached the `Completed` state.

---

## 2. CLI Usage

`arcctl` runs inside any Node.js and TypeScript environment. Run it targeting any SysML running snapshot:

```bash
npx ts-node -O '{"allowImportingTsExtensions": true, "noEmit": true}' arcctl.ts <filepath> [options]
```

### Options
* `--status`  : Enables the 3-column value ledger layout and status indicators.
* `--inspect` : Performs deep node inspection, printing custom attributes, expected schemas, and embedded LLM runbook prompts inline.

---

## 3. Visualizing the Dashboard

Executing `arcctl` with the `--status` flag produces a beautifully aligned, capitalized table structure:

```bash
npx ts-node -O '{"allowImportingTsExtensions": true, "noEmit": true}' arcctl.ts arc/arc-instance-refined.sysml --status
```

### Visual Output Example:
```text
MISSION TREE                                      BANKED    STAKED    REALIZED
------------                                      ------    ------    --------
[A] Release v2.4.0 Production Rollout (Refined)
├── [ ] Deploy & Release to Production            100       0         0
├── [*] Engineering Pipeline                      0         160       20
│   ├── [ ] Integration & E2E Testing             25        100       0
│   ├── [*] Pull Request & Code Review            15        125       0
│   └── [X] Security Scan (Semgrep)               20        140       0
└── [X] Requirements Gathering                    10        160       20
```

---

## 4. Column Explanations & Status Indicators

### Status Indicators (Uniform 3-Character Brackets)
* `[ ]` : **Planned** / Uninitialized.
* `[o]` : **Ready** to start (pre-conditions met).
* `[*]` : **Running** actively.
* `[!]` : **Blocked** by an active hazard or pre-condition constraint.
* `[X]` : **Completed** successfully.
* `[F]` : **Failed** execution.

### Column Mapping
1. **MISSION TREE (Columns 1–49)**:  
   Displays the recursive hierarchical breakdown of your missions, decorated with structural branch wires (`├──`, `└──`, `│  `) and status brackets.
2. **BANKED (Columns 50–59)**:  
   The statically declared immediate value point-weight of this node.
3. **STAKED (Columns 60–69)**:  
   The dynamic, derived potential value. It shows the total weight of downstream tasks resting on this node's shoulders.
4. **REALIZED (Columns 70+)**:  
   The sum of banked value for all completed successor nodes, representing how much of your "staked investment" has been successfully claimed.

---

## 5. Walkthrough of the Calculation Math

Let's unpack the exact mathematics our graph-traversal engine used to derive the values in the example above:

### The Dependency Flow Network:
Our instance model [`arc/arc-instance-refined.sysml`](file:///home/aobersnel/arc/arc-instance-refined.sysml) declares the following flows:
* `requirements` $\rightarrow$ `engineering_pipeline` $\rightarrow$ `deployment`
* Nested inside `engineering_pipeline`:  
  `security_scan` $\rightarrow$ `pr_review` $\rightarrow$ `integration_tests`

### Why `Requirements Gathering` has `Staked: 160` and `Realized: 20`:
1. **Downstream Transitive Successors**:  
   Because `requirements` flows to `engineering_pipeline` (which expands into `security_scan`, `pr_review`, and `integration_tests`) and ultimately flows to `deployment`, **all other nodes are downstream successors of `requirements`**.
2. **Calculating Staked Value**:  
   We sum the banked values of all successors:
   $$\text{Staked} = B_{\text{security\_scan}} (20) + B_{\text{pr\_review}} (15) + B_{\text{integration\_tests}} (25) + B_{\text{deployment}} (100) = 160$$
3. **Calculating Realized Value**:  
   Out of all those downstream successors, **only `security_scan` is currently Completed**.
   $$\text{Realized} = B_{\text{security\_scan}} (20) = 20$$
4. **Output**:  
   Hence, the requirements line renders:
   ```text
   └── [X] Requirements Gathering                    10        160       20
   ```

### Why `Security Scan (Semgrep)` has `Staked: 140` and `Realized: 0`:
1. **Downstream Transitive Successors**:  
   `security_scan` flows to `pr_review`, which flows to `integration_tests`, which implicitly propagates up to the parent's successor `deployment`. So its successors are `pr_review`, `integration_tests`, and `deployment`.
2. **Calculating Staked Value**:  
   $$\text{Staked} = B_{\text{pr\_review}} (15) + B_{\text{integration\_tests}} (25) + B_{\text{deployment}} (100) = 140$$
3. **Calculating Realized Value**:  
   None of its downstream successors are completed yet, so **Realized is `0`**.
4. **Output**:  
   ```text
   └── [X] Security Scan (Semgrep)                   20        140       0
   ```

---

## 6. Comprehensive Inspection Mode

When running with the `--inspect` option, `arcctl` displays these aligned value columns while recursively printing deep, actionable attributes and embedded instructions for your Agentic LLMs right below each node:

```text
├── [*] Pull Request & Code Review                15        125       0
│       ├─ [attr] min_approvers: 2
│       ├─ [attr] pr_metadata_file: scratch/pr_782.json
│       ├─ [attr] require_clean_ci: true
│       ├─ [attr] review_report_file: scratch/review_pr_782.md
│       ├─ [attr] target_branch: main
```

This makes the SysML snapshot file a completely **self-contained state machine, topology map, and runbook** that an agent can read, visualize, and execute in perfect harmony.
