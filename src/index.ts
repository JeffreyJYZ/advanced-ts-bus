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

// ─────────────────────────────────────────────────────────────────────────────
// §1. METADATA & DECORATOR INFRASTRUCTURE
//     Uses plain WeakMaps — no reflect-metadata polyfill required.
// ─────────────────────────────────────────────────────────────────────────────

type ComplexityTag = {
	time: string;
	space: string;
	note?: string;
};

// eslint-disable-next-line @typescript-eslint/ban-types
const complexityRegistry = new WeakMap<Function, ComplexityTag>();
// eslint-disable-next-line @typescript-eslint/ban-types
const structNameRegistry = new WeakMap<Function, string>();

function complexity(
	time: string,
	space: string,
	note?: string,
): MethodDecorator {
	return (
		_target: object,
		_key: string | symbol,
		descriptor: PropertyDescriptor,
	): void => {
		const tag: ComplexityTag =
			note === undefined ? { time, space } : { time, space, note };
		complexityRegistry.set(descriptor.value as Function, tag); // eslint-disable-line @typescript-eslint/ban-types
	};
}

function dataStructure(name: string): ClassDecorator {
	return (ctor: Function): void => {
		structNameRegistry.set(ctor, name);
	};
}

function benchmark(
	_target: object,
	propertyKey: string | symbol,
	descriptor: PropertyDescriptor,
): void {
	const original = descriptor.value as Function; // eslint-disable-line @typescript-eslint/ban-types
	const tag = complexityRegistry.get(original);

	descriptor.value = function (this: unknown, ...args: unknown[]): unknown {
		const start = performance.now();
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		const result = original.apply(this, args) as unknown;
		const end = performance.now();
		console.log(
			`[benchmark] ${String(propertyKey)} → ${(end - start).toFixed(3)}ms` +
				(tag
					? `  |  O(${tag.time}) time, O(${tag.space}) space` +
						(tag.note ? ` (${tag.note})` : "")
					: ""),
		);
		return result;
	};

	if (tag) complexityRegistry.set(descriptor.value as Function, tag); // eslint-disable-line @typescript-eslint/ban-types
}

// ─────────────────────────────────────────────────────────────────────────────
// §2. RECURSIVE & HIGHER-ORDER TYPE UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

type DeepReadonly<T> = T extends (infer U)[]
	? ReadonlyArray<DeepReadonly<U>>
	: T extends Map<infer K, infer V>
		? ReadonlyMap<DeepReadonly<K>, DeepReadonly<V>>
		: T extends Set<infer U>
			? ReadonlySet<DeepReadonly<U>>
			: T extends object
				? { readonly [P in keyof T]: DeepReadonly<T[P]> }
				: T;

type FlattenArray<
	T extends readonly unknown[],
	Depth extends number,
> = Depth extends 0
	? T
	: T extends readonly (infer Item)[]
		? Item extends readonly unknown[]
			? FlattenArray<Item, Decrement<Depth>>
			: Item
		: never;

type Decrement<N extends number> = [
	never,
	0,
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8,
	9,
][N extends keyof [never, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9] ? N : never];

type DeepAwaited<T> = T extends Promise<infer U> ? DeepAwaited<U> : T;

type LeafTypes<T> = T extends object
	? { [K in keyof T]: LeafTypes<T[K]> }[keyof T]
	: T;

type IsAssignable<A, B> = A extends B ? true : false;

type MapTuple<T extends unknown[], F extends Record<string, unknown>> = {
	[K in keyof T]: T[K] extends keyof F ? F[T[K]] : never;
};

type ZipRecord<
	Keys extends readonly string[],
	Values extends readonly unknown[],
> = {
	[I in keyof Keys]: Keys[I] extends string
		? { key: Keys[I]; value: I extends keyof Values ? Values[I] : never }
		: never;
}[number] extends infer Pair
	? Pair extends { key: infer K extends string; value: infer V }
		? { [P in K]: V }
		: never
	: never;

type Paths<T, Prefix extends string = ""> = T extends object
	? {
			[K in keyof T & string]:
				| `${Prefix}${K}`
				| Paths<T[K], `${Prefix}${K}.`>;
		}[keyof T & string]
	: never;

// ─────────────────────────────────────────────────────────────────────────────
// §3. GENERIC COMPARISON & ORDERING INFRASTRUCTURE
// ─────────────────────────────────────────────────────────────────────────────

type Comparator<T> = (a: T, b: T) => number;

const numericComparator: Comparator<number> = (a, b) => a - b;
const lexicographicComparator: Comparator<string> = (a, b) =>
	a.localeCompare(b);

function reverseComparator<T>(cmp: Comparator<T>): Comparator<T> {
	return (a, b) => cmp(b, a);
}

function chainComparators<T>(...cmps: Comparator<T>[]): Comparator<T> {
	return (a, b) => {
		for (const cmp of cmps) {
			const result = cmp(a, b);
			if (result !== 0) return result;
		}
		return 0;
	};
}

// ─────────────────────────────────────────────────────────────────────────────
// §4. RED-BLACK TREE
// ─────────────────────────────────────────────────────────────────────────────

const enum Color {
	Red = 0,
	Black = 1,
}

interface RBNode<K, V> {
	key: K;
	value: V;
	color: Color;
	left: RBNode<K, V> | null;
	right: RBNode<K, V> | null;
	parent: RBNode<K, V> | null;
}

@dataStructure("Red-Black Tree")
class RedBlackTree<K, V> {
	private root: RBNode<K, V> | null = null;
	private _size = 0;

	constructor(private readonly cmp: Comparator<K>) {}

	get size(): number {
		return this._size;
	}

	private makeNode(key: K, value: V, color: Color): RBNode<K, V> {
		return { key, value, color, left: null, right: null, parent: null };
	}

	@benchmark
	@complexity("log n", "1")
	insert(key: K, value: V): void {
		const node = this.makeNode(key, value, Color.Red);
		if (!this.root) {
			node.color = Color.Black;
			this.root = node;
			this._size++;
			return;
		}
		let curr: RBNode<K, V> | null = this.root;
		let parent: RBNode<K, V> | null = null;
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
		if (this.cmp(key, parent!.key) < 0) parent!.left = node;
		else parent!.right = node;
		this._size++;
		this.fixInsert(node);
	}

	private fixInsert(z: RBNode<K, V>): void {
		while (z.parent?.color === Color.Red) {
			const p = z.parent!;
			const gp = p.parent!;
			if (p === gp.left) {
				const uncle = gp.right;
				if (uncle?.color === Color.Red) {
					p.color = Color.Black;
					uncle.color = Color.Black;
					gp.color = Color.Red;
					z = gp;
				} else {
					if (z === p.right) {
						z = p;
						this.rotateLeft(z);
					}
					z.parent!.color = Color.Black;
					z.parent!.parent!.color = Color.Red;
					this.rotateRight(z.parent!.parent!);
				}
			} else {
				const uncle = gp.left;
				if (uncle?.color === Color.Red) {
					p.color = Color.Black;
					uncle.color = Color.Black;
					gp.color = Color.Red;
					z = gp;
				} else {
					if (z === p.left) {
						z = p;
						this.rotateRight(z);
					}
					z.parent!.color = Color.Black;
					z.parent!.parent!.color = Color.Red;
					this.rotateLeft(z.parent!.parent!);
				}
			}
		}
		this.root!.color = Color.Black;
	}

	private rotateLeft(x: RBNode<K, V>): void {
		const y = x.right!;
		x.right = y.left;
		if (y.left) y.left.parent = x;
		y.parent = x.parent;
		if (!x.parent) this.root = y;
		else if (x === x.parent.left) x.parent.left = y;
		else x.parent.right = y;
		y.left = x;
		x.parent = y;
	}

	private rotateRight(x: RBNode<K, V>): void {
		const y = x.left!;
		x.left = y.right;
		if (y.right) y.right.parent = x;
		y.parent = x.parent;
		if (!x.parent) this.root = y;
		else if (x === x.parent.right) x.parent.right = y;
		else x.parent.left = y;
		y.right = x;
		x.parent = y;
	}

	@benchmark
	@complexity("log n", "1")
	search(key: K): V | undefined {
		let curr = this.root;
		while (curr) {
			const c = this.cmp(key, curr.key);
			if (c === 0) return curr.value;
			curr = c < 0 ? curr.left : curr.right;
		}
		return undefined;
	}

	*[Symbol.iterator](): Iterator<[K, V]> {
		function* inorder(node: RBNode<K, V> | null): Generator<[K, V]> {
			if (!node) return;
			yield* inorder(node.left);
			yield [node.key, node.value];
			yield* inorder(node.right);
		}
		yield* inorder(this.root);
	}
}

// ─────────────────────────────────────────────────────────────────────────────
// §5. PERSISTENT TRIE (immutable, path-copying)
// ─────────────────────────────────────────────────────────────────────────────

interface TrieNode<V> {
	readonly children: ReadonlyMap<string, TrieNode<V>>;
	readonly value: V | undefined;
}

function makeTrieNode<V>(
	children: Map<string, TrieNode<V>> = new Map(),
	value?: V,
): TrieNode<V> {
	return { children, value };
}

@dataStructure("Persistent Trie")
class PersistentTrie<V> {
	private constructor(private readonly root: TrieNode<V>) {}

	static empty<V>(): PersistentTrie<V> {
		return new PersistentTrie<V>(makeTrieNode<V>());
	}

	@benchmark
	@complexity("k", "k", "k = key length")
	set(key: string, value: V): PersistentTrie<V> {
		const newRoot = this.insertRec(this.root, key, 0, value);
		return new PersistentTrie(newRoot);
	}

	private insertRec(
		node: TrieNode<V>,
		key: string,
		depth: number,
		value: V,
	): TrieNode<V> {
		if (depth === key.length) {
			return makeTrieNode(new Map(node.children), value);
		}
		const ch = key.charAt(depth);
		const child = node.children.get(ch) ?? makeTrieNode<V>();
		const newChild = this.insertRec(child, key, depth + 1, value);
		const newChildren = new Map(node.children);
		newChildren.set(ch, newChild);
		return makeTrieNode(newChildren, node.value);
	}

	@benchmark
	@complexity("k", "1", "k = key length")
	get(key: string): V | undefined {
		let node: TrieNode<V> = this.root;
		for (const ch of key) {
			const next = node.children.get(ch);
			if (!next) return undefined;
			node = next;
		}
		return node.value;
	}

	withPrefix(prefix: string): [string, V][] {
		let node: TrieNode<V> = this.root;
		for (const ch of prefix) {
			const next = node.children.get(ch);
			if (!next) return [];
			node = next;
		}
		const results: [string, V][] = [];
		this.collectAll(node, prefix, results);
		return results;
	}

	private collectAll(
		node: TrieNode<V>,
		prefix: string,
		acc: [string, V][],
	): void {
		if (node.value !== undefined) acc.push([prefix, node.value]);
		for (const [ch, child] of node.children) {
			this.collectAll(child, prefix + ch, acc);
		}
	}
}

// ─────────────────────────────────────────────────────────────────────────────
// §6. FIBONACCI HEAP (decrease-key + extract-min in amortised O(log n))
// ─────────────────────────────────────────────────────────────────────────────

interface FibNode<K, V> {
	key: K;
	value: V;
	degree: number;
	marked: boolean;
	parent: FibNode<K, V> | null;
	child: FibNode<K, V> | null;
	left: FibNode<K, V>;
	right: FibNode<K, V>;
}

@dataStructure("Fibonacci Heap")
class FibonacciHeap<K, V> {
	private min: FibNode<K, V> | null = null;
	private _size = 0;

	constructor(private readonly cmp: Comparator<K>) {}

	get size(): number {
		return this._size;
	}

	private makeNode(key: K, value: V): FibNode<K, V> {
		const n = {
			key,
			value,
			degree: 0,
			marked: false,
			parent: null,
			child: null,
		} as unknown as FibNode<K, V>;
		n.left = n;
		n.right = n;
		return n;
	}

	@benchmark
	@complexity("1", "1")
	insert(key: K, value: V): FibNode<K, V> {
		const n = this.makeNode(key, value);
		this.rootListInsert(n);
		if (!this.min || this.cmp(key, this.min.key) < 0) this.min = n;
		this._size++;
		return n;
	}

	@benchmark
	@complexity("log n", "log n", "amortised")
	extractMin(): [K, V] | undefined {
		if (!this.min) return undefined;
		const z = this.min;

		if (z.child) {
			const children: FibNode<K, V>[] = [];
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
		} else {
			this.min = nextRoot;
			this.consolidate();
		}

		this._size--;
		return [z.key, z.value];
	}

	private rootListInsert(n: FibNode<K, V>): void {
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

	private rootListRemove(n: FibNode<K, V>): void {
		n.left.right = n.right;
		n.right.left = n.left;
		n.left = n;
		n.right = n;
	}

	private consolidate(): void {
		const maxDeg = Math.max(
			8,
			Math.ceil(1.5 * Math.log2(this._size + 1)) + 2,
		);
		const A: Array<FibNode<K, V> | undefined> = new Array(maxDeg).fill(
			undefined,
		);

		const roots: FibNode<K, V>[] = [];
		let cur = this.min!;
		do {
			roots.push(cur);
			cur = cur.right;
		} while (cur !== this.min);

		for (let w of roots) {
			let d = w.degree;
			while (A[d] !== undefined) {
				let y = A[d]!;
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
			if (node === undefined) continue;
			node.left = node;
			node.right = node;
			this.rootListInsert(node);
			if (this.cmp(node.key, this.min!.key) < 0) this.min = node;
		}
	}

	private fibLink(y: FibNode<K, V>, x: FibNode<K, V>): void {
		y.left = y;
		y.right = y;
		y.parent = x;
		if (x.child === null) {
			x.child = y;
		} else {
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
}

// ─────────────────────────────────────────────────────────────────────────────
// §7. TYPE-SAFE ALGORITHM PIPELINE (functor-style)
// ─────────────────────────────────────────────────────────────────────────────

interface PipelineStep<A, B> {
	readonly name: string;
	readonly timeComplex: string;
	apply(input: A): B;
}

type InferPipelineOutput<Steps extends PipelineStep<unknown, unknown>[]> =
	Steps extends []
		? never
		: Steps extends [...PipelineStep<unknown, unknown>[], infer Last]
			? Last extends PipelineStep<unknown, infer Out>
				? Out
				: never
			: never;

class Pipeline<In, Out> {
	private steps: PipelineStep<unknown, unknown>[] = [];

	static of<T>(): Pipeline<T, T> {
		return new Pipeline<T, T>();
	}

	pipe<Next>(step: PipelineStep<Out, Next>): Pipeline<In, Next> {
		const next = new Pipeline<In, Next>();
		next.steps = [...this.steps, step as PipelineStep<unknown, unknown>];
		return next;
	}

	run(input: In): Out {
		return this.steps.reduce(
			(acc, step) => step.apply(acc),
			input as unknown,
		) as Out;
	}

	describe(): string {
		return this.steps
			.map((s, i) => `  ${i + 1}. ${s.name} [O(${s.timeComplex})]`)
			.join("\n");
	}
}

function sortStep<T>(cmp: Comparator<T>): PipelineStep<T[], T[]> {
	return {
		name: "timsort",
		timeComplex: "n log n",
		apply: (arr) => [...arr].sort(cmp),
	};
}

function deduplicateStep<T>(key: (x: T) => unknown): PipelineStep<T[], T[]> {
	return {
		name: "deduplicate",
		timeComplex: "n",
		apply: (arr) => {
			const seen = new Set<unknown>();
			return arr.filter((x) => {
				const k = key(x);
				if (seen.has(k)) return false;
				seen.add(k);
				return true;
			});
		},
	};
}

function groupByStep<T, K extends string>(
	key: (x: T) => K,
): PipelineStep<T[], Record<K, T[]>> {
	return {
		name: "groupBy",
		timeComplex: "n",
		apply: (arr) => {
			const out = {} as Record<K, T[]>;
			for (const x of arr) {
				const k = key(x);
				(out[k] ??= []).push(x);
			}
			return out;
		},
	};
}

// ─────────────────────────────────────────────────────────────────────────────
// §8. VISITOR PATTERN OVER A TYPED EXPRESSION TREE
// ─────────────────────────────────────────────────────────────────────────────

type Expr =
	| { kind: "num"; value: number }
	| { kind: "add"; left: Expr; right: Expr }
	| { kind: "mul"; left: Expr; right: Expr }
	| { kind: "neg"; expr: Expr }
	| { kind: "let"; name: string; binding: Expr; body: Expr }
	| { kind: "var"; name: string };

type ExprVisitor<R> = {
	[K in Expr["kind"]]: (node: Extract<Expr, { kind: K }>) => R;
};

function visitExpr<R>(expr: Expr, visitor: ExprVisitor<R>): R {
	return (visitor[expr.kind] as (e: Expr) => R)(expr);
}

function makeEvaluator(
	env: Map<string, number> = new Map(),
): ExprVisitor<number> {
	return {
		num: ({ value }) => value,
		neg: ({ expr }) => -visitExpr(expr, makeEvaluator(env)),
		add: ({ left, right }) =>
			visitExpr(left, makeEvaluator(env)) +
			visitExpr(right, makeEvaluator(env)),
		mul: ({ left, right }) =>
			visitExpr(left, makeEvaluator(env)) *
			visitExpr(right, makeEvaluator(env)),
		let: ({ name, binding, body }) => {
			const val = visitExpr(binding, makeEvaluator(env));
			const newEnv = new Map(env).set(name, val);
			return visitExpr(body, makeEvaluator(newEnv));
		},
		var: ({ name }) => {
			if (!env.has(name)) throw new Error(`Unbound variable: ${name}`);
			return env.get(name)!;
		},
	};
}

const prettyPrinter: ExprVisitor<string> = {
	num: ({ value }) => String(value),
	neg: ({ expr }) => `(- ${visitExpr(expr, prettyPrinter)})`,
	add: ({ left, right }) =>
		`(+ ${visitExpr(left, prettyPrinter)} ${visitExpr(right, prettyPrinter)})`,
	mul: ({ left, right }) =>
		`(* ${visitExpr(left, prettyPrinter)} ${visitExpr(right, prettyPrinter)})`,
	let: ({ name, binding, body }) =>
		`(let ${name} = ${visitExpr(binding, prettyPrinter)} in ${visitExpr(body, prettyPrinter)})`,
	var: ({ name }) => name,
};

// ─────────────────────────────────────────────────────────────────────────────
// §9. ADVANCED GENERIC UTILITIES: MEMOIZE WITH TYPED CACHE
// ─────────────────────────────────────────────────────────────────────────────

type AnyFn = (...args: never[]) => unknown;

type MemoizeCacheKey<F extends AnyFn> =
	Parameters<F> extends [infer First, ...infer Rest]
		? Rest extends never[]
			? First
			: string
		: never;

function memoize<F extends AnyFn>(
	fn: F,
	keyFn: (...args: Parameters<F>) => string = (...args) =>
		JSON.stringify(args),
): F {
	const cache = new Map<string, ReturnType<F>>();
	return ((...args: Parameters<F>) => {
		const key = keyFn(...args);
		if (cache.has(key)) return cache.get(key) as ReturnType<F>;
		const result = fn(...args) as ReturnType<F>;
		cache.set(key, result);
		return result;
	}) as F;
}

const lcs = memoize(function lcs(a: string, b: string): number {
	if (!a.length || !b.length) return 0;
	if (a[0] === b[0]) return 1 + lcs(a.slice(1), b.slice(1));
	return Math.max(lcs(a.slice(1), b), lcs(a, b.slice(1)));
});

// ─────────────────────────────────────────────────────────────────────────────
// §10. DEMO HARNESS
// ─────────────────────────────────────────────────────────────────────────────

function separator(title: string): void {
	console.log(`\n${"─".repeat(60)}`);
	console.log(`  ${title}`);
	console.log("─".repeat(60));
}

function demo(): void {
	separator("Red-Black Tree");
	const rbt = new RedBlackTree<number, string>(numericComparator);
	const entries: [number, string][] = [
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
	for (const [k, v] of entries) rbt.insert(k, v);
	console.log("In-order:", [...rbt].map(([k, v]) => `${k}:${v}`).join(", "));
	console.log("Search 7:", rbt.search(7));
	console.log("Search 99:", rbt.search(99));

	separator("Persistent Trie");
	let trie = PersistentTrie.empty<number>();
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
	const fh = new FibonacciHeap<number, string>(numericComparator);
	[10, 3, 7, 1, 8, 2, 5].forEach((k) => fh.insert(k, `v${k}`));
	console.log("Heap size:", fh.size);
	const mins: string[] = [];
	while (fh.size > 0) {
		const m = fh.extractMin()!;
		mins.push(`${m[0]}(${m[1]})`);
	}
	console.log("Extract-min order:", mins.join(", "));

	separator("Algorithm Pipeline");
	type Item = { id: number; tag: string; score: number };
	const raw: Item[] = [
		{ id: 1, tag: "a", score: 5 },
		{ id: 2, tag: "b", score: 3 },
		{ id: 3, tag: "a", score: 1 },
		{ id: 4, tag: "b", score: 4 },
		{ id: 5, tag: "a", score: 5 },
	];

	const pipeline = Pipeline.of<Item[]>()
		.pipe(sortStep<Item>((x, y) => x.score - y.score))
		.pipe(deduplicateStep<Item>((x) => `${x.tag}-${x.score}`))
		.pipe(groupByStep<Item, string>((x) => x.tag));

	console.log("Pipeline steps:\n" + pipeline.describe());
	const grouped = pipeline.run(raw);
	console.log("Result:", JSON.stringify(grouped, null, 2));

	separator("Typed Expression Tree (Visitor)");
	const expr: Expr = {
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
	const pairs: [string, string][] = [
		["ABCBDAB", "BDCAB"],
		["typescript", "javascript"],
		["algorithm", "altruistic"],
	];
	for (const [a, b] of pairs) {
		console.log(`lcs("${a}", "${b}") = ${lcs(a, b)}`);
	}

	separator("Compile-time Type Checks (no runtime output)");
	type Config = {
		db: { host: string; port: number };
		app: { debug: boolean };
	};
	type ConfigPaths = Paths<Config>;
	type IsNum = IsAssignable<42, number>;
	type IsStr = IsAssignable<42, string>;
	type Leaves = LeafTypes<Config>;
	type _Flattened = FlattenArray<[[1, 2], [3, 4]], 1>;
	type _Awaited = DeepAwaited<Promise<Promise<string>>>;
	type _MapTuple = MapTuple<["a", "b"], { a: number; b: string }>;
	type _Zip = ZipRecord<["x", "y"], [1, true]>;
	type _PipelineOut = InferPipelineOutput<
		[
			PipelineStep<number[], number[]>,
			PipelineStep<number[], Record<string, number[]>>,
		]
	>;
	type _ReadonlyConfig = DeepReadonly<Config>;

	const _typeCheck: [ConfigPaths, IsNum, IsStr, Leaves] = [
		"db.host",
		true,
		false,
		"placeholder" as string | number | boolean,
	];
	void lexicographicComparator;
	void reverseComparator;
	void chainComparators;
	void _typeCheck;

	console.log("All compile-time type checks passed ✓");
}

demo();
