import * as fs from 'fs';
import { SysMLParser } from './sysml_query.ts';
import type { ActionNode } from './sysml_query.ts';

// =========================================================================
// ArcCtl Tool Implementation (Compiled strictly from arcctl_tool_model.sysml)
// =========================================================================
export class ArcCtl {
    public target_filepath: string;
    public show_status: boolean;
    public inspect: boolean;
    private parser: SysMLParser;

    constructor(target_filepath: string, show_status: boolean, inspect: boolean = false) {
        this.target_filepath = target_filepath;
        this.show_status = show_status;
        this.inspect = inspect;
        this.parser = new SysMLParser(this.target_filepath);
    }

    /**
     * 1. get_status_indicator(state, progress)
     * Maps state enums to lightweight ASCII brackets (non-picture)
     */
    public get_status_indicator(state: string | undefined, progress?: number | undefined): string {
        if (!state) {
            return "[ ]"; // Default uninitialized/planned
        }

        switch (state) {
            case "Planned":
                return "[ ]";
            case "Ready":
                return "[o]";
            case "Running":
                return "[*]";
            case "Blocked":
                return "[!]";
            case "Completed":
                return "[X]";
            case "Failed":
                return "[F]";
            case "Created":
                return "[C]";
            case "Active":
                return "[A]";
            case "Suspended":
                return "[S]";
            default:
                // Fallback direct string representation if custom state
                return `[${state}]`;
        }
    }

    /**
     * Recursively gathers all transitive downstream successors, including hierarchical expansion.
     */
    public get_transitive_successors(fullname: string, visited = new Set<string>()): Set<string> {
        // 1. Direct flow successors
        const successors = this.parser.get_successors(fullname);
        for (const succ of successors) {
            if (!visited.has(succ)) {
                visited.add(succ);
                this.get_transitive_successors(succ, visited);
            }
        }

        // 2. Downward expansion: if this is a parent, any flow to it implies flows to all its sub-actions
        const node = this.parser.flat_actions[fullname];
        if (node && node.sub_actions) {
            for (const sub_key of Object.keys(node.sub_actions)) {
                const sub_fullname = `${fullname}.${sub_key}`;
                if (!visited.has(sub_fullname)) {
                    visited.add(sub_fullname);
                    this.get_transitive_successors(sub_fullname, visited);
                }
            }
        }

        // 3. Upward propagation: if this node is a sub-action, and has no outgoing flows,
        // it implicitly flows to whatever its parent flows to.
        if (successors.length === 0 && fullname.includes(".")) {
            const parts = fullname.split(".");
            parts.pop();
            const parent_fullname = parts.join(".");
            const parent_successors = this.parser.get_successors(parent_fullname);
            for (const p_succ of parent_successors) {
                if (!visited.has(p_succ)) {
                    visited.add(p_succ);
                    this.get_transitive_successors(p_succ, visited);
                }
            }
        }

        return visited;
    }

    /**
     * Calculates the derived staked value based on the banked values of downstream successors.
     */
    public calculate_derived_staked_value(fullname: string): number {
        const successors = this.get_transitive_successors(fullname);
        let total = 0;
        for (const succ of successors) {
            const act = this.parser.flat_actions[succ];
            if (act && act.attributes && act.attributes.banked_value !== undefined) {
                total += act.attributes.banked_value;
            }
        }
        return total;
    }

    /**
     * Calculates the realized staked value based on the completed downstream successors.
     */
    public calculate_realized_staked_value(fullname: string): number {
        const successors = this.get_transitive_successors(fullname);
        let total = 0;
        for (const succ of successors) {
            const act = this.parser.flat_actions[succ];
            if (act && act.attributes && act.attributes.current_state === "Completed") {
                if (act.attributes.banked_value !== undefined) {
                    total += act.attributes.banked_value;
                }
            }
        }
        return total;
    }

    /**
     * 2. render_recursive(node, prefix, is_last, fullname)
     * Recursively walks action and sub-action nodes to output tree branches.
     */
    public render_recursive(node: ActionNode, prefix: string, is_last: boolean, fullname: string) {
        // Retrieve attributes
        const attributes = node.attributes || {};
        const custom_name = attributes.name || node.action_name;
        const current_state = attributes.current_state;
        const progress = attributes.progress;
        
        const banked = attributes.banked_value;

        // Construct indicator prefix
        let status_prefix = "";
        if (this.show_status) {
            status_prefix = this.get_status_indicator(current_state, progress) + " ";
        }

        // Construct value suffix and print node with padding
        const branch = is_last ? "└── " : "├── ";
        const base_line = `${prefix}${branch}${status_prefix}${custom_name}`;

        if (banked !== undefined) {
            const staked_derived = this.calculate_derived_staked_value(fullname);
            const staked_realized = this.calculate_realized_staked_value(fullname);
            
            const b_str = String(banked).padEnd(10);
            const s_str = String(staked_derived).padEnd(10);
            const r_str = String(staked_realized);
            
            const target_col = 50;
            const padding = base_line.length < target_col ? " ".repeat(target_col - base_line.length) : "  ";
            console.log(`${base_line}${padding}${b_str}${s_str}${r_str}`);
        } else {
            console.log(base_line);
        }

        // If inspecting, list rich attributes
        if (this.inspect) {
            const attr_keys = Object.keys(attributes).filter(
                k => k !== "name" && k !== "current_state" && k !== "progress" && k !== "banked_value" && k !== "staked_value"
            ).sort();
            if (attr_keys.length > 0) {
                const attr_prefix = prefix + (is_last ? "    " : "│   ");
                for (const key of attr_keys) {
                    let val = attributes[key];
                    if (typeof val === "string" && val.length > 80) {
                        val = val.substring(0, 77) + "...";
                    }
                    console.log(`${attr_prefix}    ├─ [attr] ${key}: ${val}`);
                }
            }
        }

        // Recurse into sub-actions
        const sub_keys = Object.keys(node.sub_actions).sort();
        const next_prefix = prefix + (is_last ? "    " : "│   ");
        
        for (let i = 0; i < sub_keys.length; i++) {
            const sub_node = node.sub_actions[sub_keys[i]];
            const is_sub_last = i === sub_keys.length - 1;
            this.render_recursive(sub_node, next_prefix, is_sub_last, `${fullname}.${sub_keys[i]}`);
        }
    }

    /**
     * 3. execute_tree_view()
     * Main orchestrator of the visual tree mapping.
     */
    public execute_tree_view() {
        // Output capitalised column headers
        const header = "MISSION TREE".padEnd(50) + "BANKED".padEnd(10) + "STAKED".padEnd(10) + "REALIZED";
        const sep = "-".repeat(12).padEnd(50) + "------".padEnd(10) + "------".padEnd(10) + "--------";
        console.log(header);
        console.log(sep);

        // Output root container metadata if present
        const root_name = this.parser.attributes.arc_name || this.parser.package_name || "Root Package";
        let root_prefix = "";
        
        if (this.show_status && this.parser.attributes.current_state) {
            root_prefix = this.get_status_indicator(this.parser.attributes.current_state) + " ";
        }
        
        console.log(`${root_prefix}${root_name}`);

        // Render root actions
        const root_keys = Object.keys(this.parser.actions).sort();
        for (let i = 0; i < root_keys.length; i++) {
            const node = this.parser.actions[root_keys[i]];
            const is_last = i === root_keys.length - 1;
            this.render_recursive(node, "", is_last, root_keys[i]);
        }
    }
}

// =========================================================================
// CLI Script Entrypoint (Orchestrates parseCLIArgs and runArcCtl)
// =========================================================================
function print_help() {
    console.log("ArcCtl Command Line Tree Visualizer (TypeScript)");
    console.log("Usage: npx ts-node arcctl.ts <filepath> [--status] [--inspect]");
    console.log("Options:");
    console.log("  --status   : Show non-picture status indicators [X], [o], [*] for each node");
    console.log("  --inspect  : Print high-density semantic attributes and prompts for each node");
}

function main() {
    const args = process.argv.slice(2);
    if (args.length < 1 || args.includes("--help") || args.includes("-h")) {
        print_help();
        process.exit(1);
    }

    let filepath: string | null = null;
    let show_status = false;
    let inspect = false;

    for (const arg of args) {
        if (arg === "--status") {
            show_status = true;
        } else if (arg === "--inspect" || arg === "-i") {
            inspect = true;
        } else if (!arg.startsWith("-")) {
            filepath = arg;
        }
    }

    if (!filepath) {
        console.error("Error: Missing target filepath.");
        print_help();
        process.exit(1);
    }

    if (!fs.existsSync(filepath)) {
        console.error(`Error: File '${filepath}' not found.`);
        process.exit(1);
    }

    const ctl = new ArcCtl(filepath, show_status, inspect);
    ctl.execute_tree_view();
}

// Run CLI
const isEntrypoint = (process.argv[1] && (
    process.argv[1].endsWith('arcctl.ts') || 
    process.argv[1].endsWith('arcctl.js')
));
if (isEntrypoint) {
    main();
}
