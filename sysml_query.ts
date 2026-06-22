import * as fs from 'fs';

export interface ASTNode {
    node_id: string;
}

export interface ActionNode extends ASTNode {
    action_name: string;
    inputs: string[];
    outputs: string[];
    sub_actions: { [key: string]: ActionNode };
    attributes?: { [key: string]: any };
}

export interface FlowEdge extends ASTNode {
    from_node: string;
    from_port: string;
    to_node: string;
    to_port: string;
}

export interface SysMLParserAST {
    parsed_filepath: string;
    package_name: string;
    actions: { [key: string]: ActionNode };
    flows: FlowEdge[];
}

export class SysMLParser {
    public filepath: string;
    public package_name: string | null = null;
    public actions: { [key: string]: ActionNode } = {};
    public flat_actions: { [key: string]: any } = {};
    public flows: FlowEdge[] = [];
    public attributes: { [key: string]: any } = {};

    constructor(filepath: string) {
        this.filepath = filepath;
        this.parse();
    }

    private find_matching_brace(text: string, start_index: number): number {
        let count = 0;
        for (let i = start_index; i < text.length; i++) {
            if (text[i] === '{') {
                count++;
            } else if (text[i] === '}') {
                count--;
                if (count === 0) {
                    return i;
                }
            }
        }
        return -1;
    }

    private parse_actions_and_flows(text: string, current_path: string[] = []): {
        actions: { [key: string]: ActionNode },
        flows: FlowEdge[],
        inputs: string[],
        outputs: string[],
        attributes: { [key: string]: any }
    } {
        const actions: { [key: string]: ActionNode } = {};
        const flows: FlowEdge[] = [];

        // Match composite and normal actions
        const header_pattern = /(?:composite\s+)?action\s+(\w+)(?:\s*:\s*\w+(?:\[[^\]]*\])?)?\s*\{/g;
        let local_text = "";
        let last_idx = 0;

        let match;
        while ((match = header_pattern.exec(text)) !== null) {
            const header_start = match.index;
            const header_end = header_pattern.lastIndex;
            const act_name = match[1];

            local_text += text.substring(last_idx, header_start);

            const open_brace_idx = header_end - 1;
            const close_brace_idx = this.find_matching_brace(text, open_brace_idx);
            if (close_brace_idx === -1) {
                header_pattern.lastIndex = header_end;
                last_idx = header_start;
                continue;
            }

            const body = text.substring(open_brace_idx + 1, close_brace_idx);
            const sub_path = [...current_path, act_name];
            const result = this.parse_actions_and_flows(body, sub_path);

            const node_id = `act_${Math.random().toString(36).substring(2, 7)}`;
            actions[act_name] = {
                node_id,
                action_name: act_name,
                inputs: result.inputs,
                outputs: result.outputs,
                sub_actions: result.actions,
                attributes: result.attributes
            };

            flows.push(...result.flows);

            header_pattern.lastIndex = close_brace_idx + 1;
            last_idx = close_brace_idx + 1;
        }
        local_text += text.substring(last_idx);

        // Parse attributes from local_text
        const attributes: { [key: string]: any } = {};
        const attr_pattern = /attribute\s+(\w+)\s*=\s*([^;]+)(?:;|$)/g;
        let attr_match;
        while ((attr_match = attr_pattern.exec(local_text)) !== null) {
            const attr_name = attr_match[1];
            let attr_val: any = attr_match[2].trim();
            if (attr_val.startsWith('"') && attr_val.endsWith('"')) {
                attr_val = attr_val.substring(1, attr_val.length - 1);
            } else {
                const num = Number(attr_val);
                if (!isNaN(num)) {
                    attr_val = num;
                } else if (attr_val === "true") {
                    attr_val = true;
                } else if (attr_val === "false") {
                    attr_val = false;
                } else if (attr_val.includes("::")) {
                    attr_val = attr_val.split("::").pop();
                }
            }
            attributes[attr_name] = attr_val;
        }

        // Parse ports from local_text
        const inputs_found: string[] = [];
        const in_matches = local_text.matchAll(/in\s+(\w+)(?:;|\s|$)/g);
        for (const m of in_matches) {
            inputs_found.push(m[1]);
        }

        const outputs_found: string[] = [];
        const out_matches = local_text.matchAll(/out\s+(\w+)(?:;|\s|$)/g);
        for (const m of out_matches) {
            outputs_found.push(m[1]);
        }

        const keywords = new Set(["action", "flow", "def", "composite", "part", "import", "package"]);
        const inputs = [...new Set(inputs_found)].filter(p => !keywords.has(p)).sort();
        const outputs = [...new Set(outputs_found)].filter(p => !keywords.has(p)).sort();

        // Parse flows from local_text
        const flow_pattern = /flow\s+(\w+)(?:\.(\w+))?\s+to\s+(\w+)(?:\.(\w+))?;/g;
        let flow_match;
        while ((flow_match = flow_pattern.exec(local_text)) !== null) {
            const from_n = flow_match[1];
            const from_p = flow_match[2] || "out_port";
            const to_n = flow_match[3];
            const to_p = flow_match[4] || "in_port";

            const full_from_n = [...current_path, from_n].join(".");
            const full_to_n = [...current_path, to_n].join(".");

            const flow_id = `flow_${Math.random().toString(36).substring(2, 7)}`;
            flows.push({
                node_id: flow_id,
                from_node: full_from_n,
                from_port: from_p,
                to_node: full_to_n,
                to_port: to_p
            });
        }

        return { actions, flows, inputs, outputs, attributes };
    }

    public parse() {
        if (!fs.existsSync(this.filepath)) {
            console.error(`Error: File ${this.filepath} not found.`);
            process.exit(1);
        }

        const content = fs.readFileSync(this.filepath, 'utf8');

        // Extract Package Name
        const pkg_match = content.match(/package\s+(\w+)\s*\{/);
        if (pkg_match) {
            this.package_name = pkg_match[1];
        }

        // Extract root definition
        const def_match = content.match(/(?:part|action)\s+def\s+(\w+)(?:\s*:>\s*\w+)?\s*\{/);
        let main_body = content;
        if (def_match) {
            const open_brace_idx = def_match.index! + def_match[0].length - 1;
            const close_brace_idx = this.find_matching_brace(content, open_brace_idx);
            if (close_brace_idx !== -1) {
                main_body = content.substring(open_brace_idx + 1, close_brace_idx);
            }
        }

        const result = this.parse_actions_and_flows(main_body);
        this.actions = result.actions;
        this.flows = result.flows;
        this.attributes = result.attributes;

        // Build flat_actions mapping
        this.flat_actions = {};
        const flatten = (acts: { [key: string]: ActionNode }, prefix = "") => {
            for (const [name, data] of Object.entries(acts)) {
                const full_name = prefix ? `${prefix}${name}` : name;
                this.flat_actions[full_name] = data;
                if (data.sub_actions) {
                    flatten(data.sub_actions, `${full_name}.`);
                }
            }
        };
        flatten(this.actions);
    }

    public list_actions() {
        console.log(`--- Actions in Package '${this.package_name}' ---`);
        const print_rec = (acts: { [key: string]: ActionNode }, indent = "") => {
            for (const name of Object.keys(acts).sort()) {
                const data = acts[name];
                const in_str = data.inputs.length > 0 ? data.inputs.join(", ") : "none";
                const out_str = data.outputs.length > 0 ? data.outputs.join(", ") : "none";
                console.log(`${indent}Action: ${name}`);
                console.log(`${indent}  Inputs:  [${in_str}]`);
                console.log(`${indent}  Outputs: [${out_str}]`);
                if (Object.keys(data.sub_actions).length > 0) {
                    console.log(`${indent}  Sub-actions:`);
                    print_rec(data.sub_actions, indent + "    ");
                }
                console.log();
            }
        };
        print_rec(this.actions);
    }

    public list_flows() {
        console.log(`--- Data Flows in Package '${this.package_name}' ---`);
        for (const flow of this.flows) {
            console.log(`Flow: ${flow.from_node}.${flow.from_port}  ===>  ${flow.to_node}.${flow.to_port}`);
        }
    }

    public show_graph() {
        console.log(`--- Workflow Graph for ${this.package_name} ---`);
        const root_actions = Object.keys(this.flat_actions).filter(name => !name.includes("."));
        if (root_actions.length === 0) {
            console.log("No actions found.");
            return;
        }

        const visited = new Set<string>();
        let current: string | null = null;

        const incoming_root = new Set<string>();
        for (const f of this.flows) {
            if (!f.from_node.includes(".") && !f.to_node.includes(".")) {
                incoming_root.add(f.to_node);
            }
        }

        for (const name of root_actions) {
            if (!incoming_root.has(name)) {
                current = name;
                break;
            }
        }

        if (!current && root_actions.length > 0) {
            current = root_actions[0];
        }

        const path: string[] = [];
        while (current && !visited.has(current) && root_actions.includes(current)) {
            visited.add(current);
            path.push(current);
            let next_node: string | null = null;
            for (const f of this.flows) {
                if (f.from_node === current && !f.to_node.includes(".")) {
                    next_node = f.to_node;
                    break;
                }
            }
            current = next_node;
        }

        console.log(path.map(act => `[${act}]`).join(" -> "));
    }

    public validate(): boolean {
        console.log("--- Verification Report ---");
        let errors = 0;
        for (const flow of this.flows) {
            const from_n = flow.from_node;
            const from_p = flow.from_port;
            const to_n = flow.to_node;
            const to_p = flow.to_port;

            // Check source
            if (!this.flat_actions[from_n]) {
                console.log(`[ERROR] Flow source action '${from_n}' is not declared.`);
                errors++;
            } else {
                const action_outputs = this.flat_actions[from_n].outputs;
                if (action_outputs.length > 0) {
                    if (!action_outputs.includes(from_p)) {
                        console.log(`[ERROR] Flow source action '${from_n}' lacks output port '${from_p}'.`);
                        errors++;
                    }
                } else {
                    if (from_p !== "out_port") {
                        console.log(`[ERROR] Flow source action '${from_n}' lacks output port '${from_p}'.`);
                        errors++;
                    }
                }
            }

            // Check destination
            if (!this.flat_actions[to_n]) {
                console.log(`[ERROR] Flow destination action '${to_n}' is not declared.`);
                errors++;
            } else {
                const action_inputs = this.flat_actions[to_n].inputs;
                if (action_inputs.length > 0) {
                    if (!action_inputs.includes(to_p)) {
                        console.log(`[ERROR] Flow destination action '${to_n}' lacks input port '${to_p}'.`);
                        errors++;
                    }
                } else {
                    if (to_p !== "in_port") {
                        console.log(`[ERROR] Flow destination action '${to_n}' lacks input port '${to_p}'.`);
                        errors++;
                    }
                }
            }
        }

        if (errors === 0) {
            console.log("[SUCCESS] All declared flows match valid action inputs/outputs.");
        } else {
            console.log(`[FAILURE] Found ${errors} verification error(s).`);
        }
        return errors === 0;
    }

    public get_start_actions(): string[] {
        const root_actions = Object.keys(this.flat_actions).filter(name => !name.includes("."));
        const incoming_root = new Set<string>();
        for (const f of this.flows) {
            if (!f.from_node.includes(".") && !f.to_node.includes(".")) {
                incoming_root.add(f.to_node);
            }
        }
        return root_actions.filter(name => !incoming_root.has(name)).sort();
    }

    public get_successors(action_name: string): string[] {
        const successors = new Set<string>();
        for (const f of this.flows) {
            if (f.from_node === action_name) {
                successors.add(f.to_node);
            }
        }
        return [...successors].sort();
    }

    public get_predecessors(action_name: string): string[] {
        const predecessors = new Set<string>();
        for (const f of this.flows) {
            if (f.to_node === action_name) {
                predecessors.add(f.from_node);
            }
        }
        return [...predecessors].sort();
    }

    public export_json(): string {
        return JSON.stringify({
            package_name: this.package_name,
            actions: this.actions,
            flows: this.flows.map(f => ({
                from_node: f.from_node,
                from_port: f.from_port,
                to_node: f.to_node,
                to_port: f.to_port
            }))
        }, null, 2);
    }
}

// =========================================================================
// CLI Entrypoint Orchestration
// =========================================================================
function print_help() {
    console.log("SysML v2 Custom Query CLI (TypeScript)");
    console.log("Usage: npx ts-node sysml_query.ts [command] [optional-args] [filepath]");
    console.log("Commands:");
    console.log("  list-actions          : List all defined actions and their input/output ports");
    console.log("  list-flows            : List all data flows and connections");
    console.log("  show                  : Print an ASCII sequential diagram of the pipeline path");
    console.log("  validate              : Check that all flow routes match declared ports");
    console.log("  start                 : Query entrypoint (starting) action(s)");
    console.log("  next <action_name>    : Query downstream actions (identifying forks/branches)");
    console.log("  prev <action_name>    : Query upstream actions (identifying joins/pre-requisites)");
    console.log("  export-json           : Export the in-memory parsed AST as JSON");
}

function main() {
    const args = process.argv.slice(2);
    if (args.length < 1) {
        print_help();
        process.exit(1);
    }

    const cmd = args[0];
    let action_arg: string | null = null;
    let filepath = "workflow.sysml";

    if (cmd === "next" || cmd === "prev") {
        if (args.length < 2) {
            console.error(`Error: Command '${cmd}' requires an action name.`);
            print_help();
            process.exit(1);
        }
        action_arg = args[1];
        filepath = args[2] || "workflow.sysml";
    } else {
        filepath = args[1] || "workflow.sysml";
    }

    if (!fs.existsSync(filepath)) {
        if (fs.existsSync("workflow.sysml")) {
            filepath = "workflow.sysml";
        } else {
            console.error(`Error: File '${filepath}' not found.`);
            process.exit(1);
        }
    }

    const parser = new SysMLParser(filepath);

    if (cmd === "list-actions") {
        parser.list_actions();
    } else if (cmd === "list-flows") {
        parser.list_flows();
    } else if (cmd === "show") {
        parser.show_graph();
    } else if (cmd === "validate") {
        parser.validate();
    } else if (cmd === "start") {
        const starts = parser.get_start_actions();
        console.log(starts.join(","));
    } else if (cmd === "next") {
        const successors = parser.get_successors(action_arg!);
        console.log(successors.join(","));
    } else if (cmd === "prev") {
        const predecessors = parser.get_predecessors(action_arg!);
        console.log(predecessors.join(","));
    } else if (cmd === "export-json") {
        console.log(parser.export_json());
    } else {
        print_help();
        process.exit(1);
    }
}

const isEntrypoint = (process.argv[1] && (
    process.argv[1].endsWith('sysml_query.ts') || 
    process.argv[1].endsWith('sysml_query.js')
));
if (isEntrypoint) {
    main();
}

