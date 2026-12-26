---
title: How values merge
description: What each function does with nested objects, arrays, empty values and class instances.
---

## Which values override

`0`, `''` and `false` override a default in all four functions.

```ts
import { required, requiredDeep, unpartial } from 'unpartial'

const defaults = { n: 1, s: 'x', b: true }
const given = { n: 0, s: '', b: false }

console.log(unpartial(defaults, given)) // => { n: 0, s: '', b: false }
console.log(required(defaults, given)) // => { n: 0, s: '', b: false }
console.log(requiredDeep(defaults, given)) // => { n: 0, s: '', b: false }
```

## One-level merge

`unpartial` and `required` replace a nested object or array as a whole.

```ts
import { unpartial } from 'unpartial'

console.log(unpartial({ log: { level: 'info', color: true } }, { log: { level: 'debug' } })) // => { log: { level: 'debug' } }
```

The result holds the same nested objects as the arguments. Changing one changes the other.

```ts
import { unpartial } from 'unpartial'

const defaults = { tags: ['a'] }
const config = unpartial(defaults, {})
config.tags.push('b')

console.log(defaults.tags) // => [ 'a', 'b' ]
```

To merge one nested object, nest a call:

```ts
import { unpartial } from 'unpartial'

const defaults = { log: { level: 'info', color: true } }
const given: { log?: { level?: string } } = { log: { level: 'debug' } }

console.log({ log: unpartial(defaults.log, given.log) }) // => { log: { level: 'debug', color: true } }
```

## Empty defaults and `null` input

If the first argument is `undefined` or `null`, every function returns it and ignores the rest.

```ts
import { unpartial } from 'unpartial'

console.log(unpartial(null as any, { a: 1 })) // => null
```

`unpartial` also removes a default whose value is `undefined` or `null`. The other functions keep it.

```ts
import { required, unpartial } from 'unpartial'

console.log(unpartial({ a: null, b: 1 }, {})) // => { b: 1 }
console.log(required({ a: null, b: 1 }, {})) // => { a: null, b: 1 }
```

## Symbol keys

`unpartial` copies string keys only. `required` also copies symbol keys.

```ts
import { required, unpartial } from 'unpartial'

const id = Symbol('id')

console.log(unpartial({ [id]: 1, a: 1 }, {})) // => { a: 1 }
console.log(required({ [id]: 1, a: 1 }, {})) // => { a: 1, Symbol(id): 1 }
```

## Deep merge

`requiredDeep` and `unpartialRecursively` treat `undefined` and `null` differently:

```ts
import { requiredDeep } from 'unpartial'

console.log(requiredDeep({ a: 1 }, { a: undefined })) // => { a: 1 }
console.log(requiredDeep({ a: 1 }, { a: null })) // => { a: null }
```

A property that the defaults lack is copied as given, including `undefined`.

```ts
import { requiredDeep } from 'unpartial'

console.log(requiredDeep({ a: 1 }, { b: undefined })) // => { a: 1, b: undefined }
```

An array in your input replaces a default array. Any other value is appended to it, `null` included.

```ts
import { requiredDeep } from 'unpartial'

console.log(requiredDeep({ a: [1] }, { a: [2] })) // => { a: [ 2 ] }
console.log(requiredDeep({ a: [1] }, { a: 2 as any })) // => { a: [ 1, 2 ] }
console.log(requiredDeep({ a: [1] }, { a: null as any })) // => { a: [ 1, null ] }
```

A nested default object meets a value that is not an object in three ways:

```ts
import { requiredDeep } from 'unpartial'

const defaults = { a: { x: 1 } }

// a truthy value is ignored
console.log(requiredDeep(defaults, { a: 'on' as any })) // => { a: { x: 1 } }
// `false`, `0` and `''` replace every property inside
console.log(requiredDeep(defaults, { a: false as any })) // => { a: { x: false } }
// `null` throws
requiredDeep(defaults, { a: null as any }) // => throws TypeError
```

## Deep merge limits

The deep merge is for plain objects, arrays and primitive values.

A `Date`, `Map`, `RegExp` or class instance inside the defaults comes out as a plain object when you also pass an input object. Its methods stop working. It stays intact when the input is `undefined` or `null`.

```ts
import { requiredDeep } from 'unpartial'

const config = requiredDeep({ since: new Date(0) }, {})

console.log(config.since instanceof Date) // => false
console.log(requiredDeep({ since: new Date(0) }, undefined).since instanceof Date) // => true
config.since.getTime() // => throws TypeError
```

This also applies when the whole argument is an array:

```ts
import { requiredDeep } from 'unpartial'

console.log(Array.isArray(requiredDeep([1, 2], []))) // => false
```

A class instance passed as a whole argument also comes out plain. Getters and prototype methods become own properties of the result.

```ts
import { requiredDeep } from 'unpartial'

class Server {
	port = 80
	get url() {
		return `http://localhost:${this.port}`
	}
}

console.log(requiredDeep(new Server(), {})) // => { port: 80, url: 'http://localhost:80' }
```

The deep merge drops symbol keys:

```ts
import { requiredDeep } from 'unpartial'

const id = Symbol('id')

console.log(requiredDeep({ [id]: 1, a: 1 }, {})) // => { a: 1 }
```

An argument with no prototype, such as `Object.create(null)`, throws. So does one that contains itself.

```ts
import { requiredDeep } from 'unpartial'

requiredDeep(Object.create(null), {}) // => throws TypeError

const loop: { self?: object } = {}
loop.self = loop
requiredDeep(loop, {}) // => throws RangeError
```

The one-level functions keep class instances that are property values. A class instance passed as a whole argument loses its prototype.

```ts
import { unpartial } from 'unpartial'

class Point {
	x = 1
}

console.log(unpartial({ at: new Point() }, {}).at instanceof Point) // => true
console.log(unpartial(new Point(), {}) instanceof Point) // => false
```
