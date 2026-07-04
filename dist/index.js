/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║         ADVANCED TYPESCRIPT: DATA STRUCTURES & ALGORITHMIC SHOWCASE         ║
 * ║                                                                              ║
 * ║  Features:                                                                   ║
 * ║   • Advanced generics & conditional types                                   ║
 * ║   • Decorators & metadata reflection                                         ║
 * ║   • Recursive & higher-order types                                           ║
 * ║   • Red-Black Tree, Persistent Trie, Fibonacci Heap                         ║
 * ║   • Full type-safe pipeline & visitor pattern                                ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PersistentTrie_1;
// eslint-disable-next-line @typescript-eslint/ban-types
const complexityRegistry = new WeakMap();
// eslint-disable-next-line @typescript-eslint/ban-types
const structNameRegistry = new WeakMap();
function complexity(time, space, note) {
    return (_target, _key, descriptor) => {
        const tag = note === undefined ? { time, space } : { time, space, note };
        complexityRegistry.set(descriptor.value, tag); // eslint-disable-line @typescript-eslint/ban-types
    };
}
function dataStructure(name) {
    return (ctor) => {
        structNameRegistry.set(ctor, name);
    };
}
function benchmark(_target, propertyKey, descriptor) {
    const original = descriptor.value; // eslint-disable-line @typescript-eslint/ban-types
    const tag = complexityRegistry.get(original);
    descriptor.value = function (...args) {
        const start = performance.now();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        const result = original.apply(this, args);
        const end = performance.now();
        console.log(`[benchmark] ${String(propertyKey)} → ${(end - start).toFixed(3)}ms` +
            (tag
                ? `  |  O(${tag.time}) time, O(${tag.space}) space` +
                    (tag.note ? ` (${tag.note})` : "")
                : ""));
        return result;
    };
    if (tag)
        complexityRegistry.set(descriptor.value, tag); // eslint-disable-line @typescript-eslint/ban-types
}
const numericComparator = (a, b) => a - b;
const lexicographicComparator = (a, b) => a.localeCompare(b);
function reverseComparator(cmp) {
    return (a, b) => cmp(b, a);
}
function chainComparators(...cmps) {
    return (a, b) => {
        for (const cmp of cmps) {
            const result = cmp(a, b);
            if (result !== 0)
                return result;
        }
        return 0;
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// §4. RED-BLACK TREE
// ─────────────────────────────────────────────────────────────────────────────
var Color;
(function (Color) {
    Color[Color["Red"] = 0] = "Red";
    Color[Color["Black"] = 1] = "Black";
})(Color || (Color = {}));
let RedBlackTree = class RedBlackTree {
    cmp;
    root = null;
    _size = 0;
    constructor(cmp) {
        this.cmp = cmp;
    }
    get size() {
        return this._size;
    }
    makeNode(key, value, color) {
        return { key, value, color, left: null, right: null, parent: null };
    }
    insert(key, value) {
        const node = this.makeNode(key, value, Color.Red);
        if (!this.root) {
            node.color = Color.Black;
            this.root = node;
            this._size++;
            return;
        }
        let curr = this.root;
        let parent = null;
        while (curr) {
            parent = curr;
            const c = this.cmp(key, curr.key);
            if (c === 0) {
                curr.value = value;
                return;
            }
            curr = c < 0 ? curr.left : curr.right;
        }
        node.parent = parent;
        if (this.cmp(key, parent.key) < 0)
            parent.left = node;
        else
            parent.right = node;
        this._size++;
        this.fixInsert(node);
    }
    fixInsert(z) {
        while (z.parent?.color === Color.Red) {
            const p = z.parent;
            const gp = p.parent;
            if (p === gp.left) {
                const uncle = gp.right;
                if (uncle?.color === Color.Red) {
                    p.color = Color.Black;
                    uncle.color = Color.Black;
                    gp.color = Color.Red;
                    z = gp;
                }
                else {
                    if (z === p.right) {
                        z = p;
                        this.rotateLeft(z);
                    }
                    z.parent.color = Color.Black;
                    z.parent.parent.color = Color.Red;
                    this.rotateRight(z.parent.parent);
                }
            }
            else {
                const uncle = gp.left;
                if (uncle?.color === Color.Red) {
                    p.color = Color.Black;
                    uncle.color = Color.Black;
                    gp.color = Color.Red;
                    z = gp;
                }
                else {
                    if (z === p.left) {
                        z = p;
                        this.rotateRight(z);
                    }
                    z.parent.color = Color.Black;
                    z.parent.parent.color = Color.Red;
                    this.rotateLeft(z.parent.parent);
                }
            }
        }
        this.root.color = Color.Black;
    }
    rotateLeft(x) {
        const y = x.right;
        x.right = y.left;
        if (y.left)
            y.left.parent = x;
        y.parent = x.parent;
        if (!x.parent)
            this.root = y;
        else if (x === x.parent.left)
            x.parent.left = y;
        else
            x.parent.right = y;
        y.left = x;
        x.parent = y;
    }
    rotateRight(x) {
        const y = x.left;
        x.left = y.right;
        if (y.right)
            y.right.parent = x;
        y.parent = x.parent;
        if (!x.parent)
            this.root = y;
        else if (x === x.parent.right)
            x.parent.right = y;
        else
            x.parent.left = y;
        y.right = x;
        x.parent = y;
    }
    search(key) {
        let curr = this.root;
        while (curr) {
            const c = this.cmp(key, curr.key);
            if (c === 0)
                return curr.value;
            curr = c < 0 ? curr.left : curr.right;
        }
        return undefined;
    }
    *[Symbol.iterator]() {
        function* inorder(node) {
            if (!node)
                return;
            yield* inorder(node.left);
            yield [node.key, node.value];
            yield* inorder(node.right);
        }
        yield* inorder(this.root);
    }
};
__decorate([
    benchmark,
    complexity("log n", "1")
], RedBlackTree.prototype, "insert", null);
__decorate([
    benchmark,
    complexity("log n", "1")
], RedBlackTree.prototype, "search", null);
RedBlackTree = __decorate([
    dataStructure("Red-Black Tree")
], RedBlackTree);
function makeTrieNode(children = new Map(), value) {
    return { children, value };
}
let PersistentTrie = PersistentTrie_1 = class PersistentTrie {
    root;
    constructor(root) {
        this.root = root;
    }
    static empty() {
        return new PersistentTrie_1(makeTrieNode());
    }
    set(key, value) {
        const newRoot = this.insertRec(this.root, key, 0, value);
        return new PersistentTrie_1(newRoot);
    }
    insertRec(node, key, depth, value) {
        if (depth === key.length) {
            return makeTrieNode(new Map(node.children), value);
        }
        const ch = key.charAt(depth);
        const child = node.children.get(ch) ?? makeTrieNode();
        const newChild = this.insertRec(child, key, depth + 1, value);
        const newChildren = new Map(node.children);
        newChildren.set(ch, newChild);
        return makeTrieNode(newChildren, node.value);
    }
    get(key) {
        let node = this.root;
        for (const ch of key) {
            const next = node.children.get(ch);
            if (!next)
                return undefined;
            node = next;
        }
        return node.value;
    }
    withPrefix(prefix) {
        let node = this.root;
        for (const ch of prefix) {
            const next = node.children.get(ch);
            if (!next)
                return [];
            node = next;
        }
        const results = [];
        this.collectAll(node, prefix, results);
        return results;
    }
    collectAll(node, prefix, acc) {
        if (node.value !== undefined)
            acc.push([prefix, node.value]);
        for (const [ch, child] of node.children) {
            this.collectAll(child, prefix + ch, acc);
        }
    }
};
__decorate([
    benchmark,
    complexity("k", "k", "k = key length")
], PersistentTrie.prototype, "set", null);
__decorate([
    benchmark,
    complexity("k", "1", "k = key length")
], PersistentTrie.prototype, "get", null);
PersistentTrie = PersistentTrie_1 = __decorate([
    dataStructure("Persistent Trie")
], PersistentTrie);
let FibonacciHeap = class FibonacciHeap {
    cmp;
    min = null;
    _size = 0;
    constructor(cmp) {
        this.cmp = cmp;
    }
    get size() {
        return this._size;
    }
    makeNode(key, value) {
        const n = {
            key,
            value,
            degree: 0,
            marked: false,
            parent: null,
            child: null,
        };
        n.left = n;
        n.right = n;
        return n;
    }
    insert(key, value) {
        const n = this.makeNode(key, value);
        this.rootListInsert(n);
        if (!this.min || this.cmp(key, this.min.key) < 0)
            this.min = n;
        this._size++;
        return n;
    }
    extractMin() {
        if (!this.min)
            return undefined;
        const z = this.min;
        if (z.child) {
            const children = [];
            let c = z.child;
            do {
                children.push(c);
                c = c.right;
            } while (c !== z.child);
            for (const child of children) {
                child.parent = null;
                this.rootListInsert(child);
            }
        }
        const nextRoot = z.right;
        const wasOnlyRoot = z.right === z;
        this.rootListRemove(z);
        if (wasOnlyRoot) {
            this.min = null;
        }
        else {
            this.min = nextRoot;
            this.consolidate();
        }
        this._size--;
        return [z.key, z.value];
    }
    rootListInsert(n) {
        if (!this.min) {
            this.min = n;
            n.left = n;
            n.right = n;
            return;
        }
        const after = this.min;
        const before = after.right;
        after.right = n;
        n.left = after;
        n.right = before;
        before.left = n;
    }
    rootListRemove(n) {
        n.left.right = n.right;
        n.right.left = n.left;
        n.left = n;
        n.right = n;
    }
    consolidate() {
        const maxDeg = Math.max(8, Math.ceil(1.5 * Math.log2(this._size + 1)) + 2);
        const A = new Array(maxDeg).fill(undefined);
        const roots = [];
        let cur = this.min;
        do {
            roots.push(cur);
            cur = cur.right;
        } while (cur !== this.min);
        for (let w of roots) {
            let d = w.degree;
            while (A[d] !== undefined) {
                let y = A[d];
                if (this.cmp(w.key, y.key) > 0) {
                    const tmp = w;
                    w = y;
                    y = tmp;
                }
                this.fibLink(y, w);
                A[d] = undefined;
                d++;
            }
            A[d] = w;
        }
        this.min = null;
        for (const node of A) {
            if (node === undefined)
                continue;
            node.left = node;
            node.right = node;
            this.rootListInsert(node);
            if (this.cmp(node.key, this.min.key) < 0)
                this.min = node;
        }
    }
    fibLink(y, x) {
        y.left = y;
        y.right = y;
        y.parent = x;
        if (x.child === null) {
            x.child = y;
        }
        else {
            const head = x.child;
            const second = head.right;
            head.right = y;
            y.left = head;
            y.right = second;
            second.left = y;
        }
        x.degree++;
        y.marked = false;
    }
};
__decorate([
    benchmark,
    complexity("1", "1")
], FibonacciHeap.prototype, "insert", null);
__decorate([
    benchmark,
    complexity("log n", "log n", "amortised")
], FibonacciHeap.prototype, "extractMin", null);
FibonacciHeap = __decorate([
    dataStructure("Fibonacci Heap")
], FibonacciHeap);
class Pipeline {
    steps = [];
    static of() {
        return new Pipeline();
    }
    pipe(step) {
        const next = new Pipeline();
        next.steps = [...this.steps, step];
        return next;
    }
    run(input) {
        return this.steps.reduce((acc, step) => step.apply(acc), input);
    }
    describe() {
        return this.steps
            .map((s, i) => `  ${i + 1}. ${s.name} [O(${s.timeComplex})]`)
            .join("\n");
    }
}
function sortStep(cmp) {
    return {
        name: "timsort",
        timeComplex: "n log n",
        apply: (arr) => [...arr].sort(cmp),
    };
}
function deduplicateStep(key) {
    return {
        name: "deduplicate",
        timeComplex: "n",
        apply: (arr) => {
            const seen = new Set();
            return arr.filter((x) => {
                const k = key(x);
                if (seen.has(k))
                    return false;
                seen.add(k);
                return true;
            });
        },
    };
}
function groupByStep(key) {
    return {
        name: "groupBy",
        timeComplex: "n",
        apply: (arr) => {
            const out = {};
            for (const x of arr) {
                const k = key(x);
                (out[k] ??= []).push(x);
            }
            return out;
        },
    };
}
function visitExpr(expr, visitor) {
    return visitor[expr.kind](expr);
}
function makeEvaluator(env = new Map()) {
    return {
        num: ({ value }) => value,
        neg: ({ expr }) => -visitExpr(expr, makeEvaluator(env)),
        add: ({ left, right }) => visitExpr(left, makeEvaluator(env)) +
            visitExpr(right, makeEvaluator(env)),
        mul: ({ left, right }) => visitExpr(left, makeEvaluator(env)) *
            visitExpr(right, makeEvaluator(env)),
        let: ({ name, binding, body }) => {
            const val = visitExpr(binding, makeEvaluator(env));
            const newEnv = new Map(env).set(name, val);
            return visitExpr(body, makeEvaluator(newEnv));
        },
        var: ({ name }) => {
            if (!env.has(name))
                throw new Error(`Unbound variable: ${name}`);
            return env.get(name);
        },
    };
}
const prettyPrinter = {
    num: ({ value }) => String(value),
    neg: ({ expr }) => `(- ${visitExpr(expr, prettyPrinter)})`,
    add: ({ left, right }) => `(+ ${visitExpr(left, prettyPrinter)} ${visitExpr(right, prettyPrinter)})`,
    mul: ({ left, right }) => `(* ${visitExpr(left, prettyPrinter)} ${visitExpr(right, prettyPrinter)})`,
    let: ({ name, binding, body }) => `(let ${name} = ${visitExpr(binding, prettyPrinter)} in ${visitExpr(body, prettyPrinter)})`,
    var: ({ name }) => name,
};
function memoize(fn, keyFn = (...args) => JSON.stringify(args)) {
    const cache = new Map();
    return ((...args) => {
        const key = keyFn(...args);
        if (cache.has(key))
            return cache.get(key);
        const result = fn(...args);
        cache.set(key, result);
        return result;
    });
}
const lcs = memoize(function lcs(a, b) {
    if (!a.length || !b.length)
        return 0;
    if (a[0] === b[0])
        return 1 + lcs(a.slice(1), b.slice(1));
    return Math.max(lcs(a.slice(1), b), lcs(a, b.slice(1)));
});
// ─────────────────────────────────────────────────────────────────────────────
// §10. DEMO HARNESS
// ─────────────────────────────────────────────────────────────────────────────
function separator(title) {
    console.log(`\n${"─".repeat(60)}`);
    console.log(`  ${title}`);
    console.log("─".repeat(60));
}
function demo() {
    separator("Red-Black Tree");
    const rbt = new RedBlackTree(numericComparator);
    const entries = [
        [5, "five"],
        [2, "two"],
        [8, "eight"],
        [1, "one"],
        [3, "three"],
        [7, "seven"],
        [9, "nine"],
        [4, "four"],
        [6, "six"],
    ];
    for (const [k, v] of entries)
        rbt.insert(k, v);
    console.log("In-order:", [...rbt].map(([k, v]) => `${k}:${v}`).join(", "));
    console.log("Search 7:", rbt.search(7));
    console.log("Search 99:", rbt.search(99));
    separator("Persistent Trie");
    let trie = PersistentTrie.empty();
    trie = trie.set("apple", 1);
    trie = trie.set("app", 2);
    trie = trie.set("apply", 3);
    trie = trie.set("banana", 4);
    trie = trie.set("band", 5);
    console.log('get("apple"):', trie.get("apple"));
    console.log('get("app"):', trie.get("app"));
    console.log('prefix "app":', trie.withPrefix("app"));
    console.log('prefix "ban":', trie.withPrefix("ban"));
    separator("Fibonacci Heap");
    const fh = new FibonacciHeap(numericComparator);
    [10, 3, 7, 1, 8, 2, 5].forEach((k) => fh.insert(k, `v${k}`));
    console.log("Heap size:", fh.size);
    const mins = [];
    while (fh.size > 0) {
        const m = fh.extractMin();
        mins.push(`${m[0]}(${m[1]})`);
    }
    console.log("Extract-min order:", mins.join(", "));
    separator("Algorithm Pipeline");
    const raw = [
        { id: 1, tag: "a", score: 5 },
        { id: 2, tag: "b", score: 3 },
        { id: 3, tag: "a", score: 1 },
        { id: 4, tag: "b", score: 4 },
        { id: 5, tag: "a", score: 5 },
    ];
    const pipeline = Pipeline.of()
        .pipe(sortStep((x, y) => x.score - y.score))
        .pipe(deduplicateStep((x) => `${x.tag}-${x.score}`))
        .pipe(groupByStep((x) => x.tag));
    console.log("Pipeline steps:\n" + pipeline.describe());
    const grouped = pipeline.run(raw);
    console.log("Result:", JSON.stringify(grouped, null, 2));
    separator("Typed Expression Tree (Visitor)");
    const expr = {
        kind: "let",
        name: "x",
        binding: { kind: "num", value: 3 },
        body: {
            kind: "mul",
            left: {
                kind: "add",
                left: { kind: "var", name: "x" },
                right: { kind: "num", value: 2 },
            },
            right: {
                kind: "neg",
                expr: {
                    kind: "add",
                    left: { kind: "var", name: "x" },
                    right: { kind: "num", value: 1 },
                },
            },
        },
    };
    console.log("Expression:", visitExpr(expr, prettyPrinter));
    console.log("Evaluated: ", visitExpr(expr, makeEvaluator()));
    separator("Memoised LCS");
    const pairs = [
        ["ABCBDAB", "BDCAB"],
        ["typescript", "javascript"],
        ["algorithm", "altruistic"],
    ];
    for (const [a, b] of pairs) {
        console.log(`lcs("${a}", "${b}") = ${lcs(a, b)}`);
    }
    separator("Compile-time Type Checks (no runtime output)");
    const _typeCheck = [
        "db.host",
        true,
        false,
        "placeholder",
    ];
    void lexicographicComparator;
    void reverseComparator;
    void chainComparators;
    void _typeCheck;
    console.log("All compile-time type checks passed ✓");
}
demo();
export {};
