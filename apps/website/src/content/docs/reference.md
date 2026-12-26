---
title: API reference
description: The four functions unpartial exports.
---

The package exports four functions. All take the defaults first. Each returns an object and leaves its arguments unchanged.

| Function | Merge | `undefined` or `null` in your input |
| --- | --- | --- |
| [`unpartial`](#unpartial) | one level | skipped |
| [`required`](#required) | one level | copied over the default |
| [`requiredDeep`](#requireddeep) | nested | [depends on the default](/unpartial/merging/#deep-merge) |
| [`unpartialRecursively`](#unpartialrecursively) | nested | same as `requiredDeep` |

## unpartial

```text
unpartial<T, R = Partial<T>>(
  base: T,
  partial: R | undefined | null
): T, with the types of R added
```

Returns a new object with the properties of `base`, overridden by those of `partial`.
A property that is `undefined` or `null` is skipped, in `partial` and in `base`.

```ts
import { unpartial } from 'unpartial'

console.log(unpartial({ a: 1, b: 2 }, { b: 3 })) // => { a: 1, b: 3 }
console.log(unpartial({ a: 1, b: 2 }, { a: null, b: 0 })) // => { a: 1, b: 0 }
console.log(unpartial({ a: 1 }, undefined)) // => { a: 1 }
```

In the result type, a property that `partial` types differently becomes a union. Properties only `partial` has are added.

```ts
import { unpartial } from 'unpartial'

const given = { port: '8080', host: 'example.com' }
const merged: { port: number | string; host: string } = unpartial({ port: 80 }, given)

console.log(merged) // => { port: '8080', host: 'example.com' }
```

Pass the type to reject unknown keys and wrong value types:

```ts
import { unpartial } from 'unpartial'

interface Config {
	port: number
}

// @ts-expect-error `prot` is not in Config
const config = unpartial<Config>({ port: 80 }, { prot: 8080 })

console.log(config) // => { port: 80, prot: 8080 }
```

If the second argument is written as the literal `undefined` or `null`, the property types become `any`. A function parameter typed `Partial<Config> | undefined` keeps them.

### Three arguments (deprecated)

```text
unpartial<T, R = Partial<T>, S = Partial<T & R>>(
  parent: T,
  base: R | undefined | null,
  partial: S | undefined | null
): T & R & S
```

Applies `base` over `parent`, then `partial` over both. It is deprecated: nest two calls instead.

```ts
import { unpartial } from 'unpartial'

const parent = { a: 1, b: 1 }
const base = { b: 2 }
const given = { c: 3 }

console.log(unpartial(unpartial(parent, base), given)) // => { a: 1, b: 2, c: 3 }
console.log(unpartial(parent, base, given)) // => { a: 1, b: 2, c: 3 }
```

## required

```text
required<T, R = T, S = T & R>(
  source1: Partial<T>,
  source2: Partial<R> | undefined | null,
  source3?: Partial<S> | null
): T & R & S
```

Works like object spread across up to three objects. A later property wins, even when its value is `undefined` or `null`.

```ts
import { required } from 'unpartial'

console.log(required({ a: 1, b: 2 }, { b: 3 }, { c: 4 })) // => { a: 1, b: 3, c: 4 }
console.log(required({ a: 1, b: 2 }, { a: undefined, b: null })) // => { a: undefined, b: null }
console.log(required({ a: 1 }, undefined)) // => { a: 1 }
```

:::caution
Pass the type argument, as in `required<Config>(defaults, given)`.
Without it, TypeScript can type an optional property as present:

```ts
import { required } from 'unpartial'

interface Config {
	log?: { level: string }
}
const defaults: Config = {}

function read(given: Partial<Config>) {
	return required(defaults, given).log.level // compiles
}

read({}) // => throws TypeError
```

The same holds for `requiredDeep`.
:::

The return type is a promise about your sources, not a check. `required<Config>({}, {})` compiles and returns `{}`.

## requiredDeep

```text
requiredDeep<T, R = T, S = T & R>(
  source1: Partial<T>,
  source2: Partial<R> | undefined | null,
  source3?: Partial<S> | null
): T & R & S
```

Merges up to three objects, going into nested objects. Read [deep merge](/unpartial/merging/#deep-merge) for arrays, `null` and class instances.

```ts
import { requiredDeep } from 'unpartial'

const defaults = { log: { level: 'info', color: true } }

console.log(requiredDeep(defaults, { log: { level: 'debug', color: true } })) // => { log: { level: 'debug', color: true } }
console.log(requiredDeep(defaults, { log: { level: 'warn' } })) // => { log: { level: 'warn', color: true } }
```

With a type argument, TypeScript checks each later source as a shallow `Partial`: a nested object in it must be complete.

## unpartialRecursively

```text
unpartialRecursively<T>(
  base: T,
  partial: Record<string, any> | undefined
): T

unpartialRecursively<T, R = Record<string, any>>(
  superBase: R,
  base: T | undefined,
  partial: Record<string, unknown> | undefined
): T & R
```

Calls `requiredDeep` with the same arguments, so it behaves the same. Only the types differ.

```ts
import { unpartialRecursively } from 'unpartial'

const defaults = { log: { level: 'info', color: true } }

console.log(unpartialRecursively(defaults, { log: { color: false } })) // => { log: { level: 'info', color: false } }
console.log(unpartialRecursively({ a: 1 }, { b: 2 }, { c: 3 })) // => { a: 1, b: 2, c: 3 }
```
