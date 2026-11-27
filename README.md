# chinese-remainder-theorem-solver-kit

Solve systems of simultaneous modular congruences to a unique solution modulo the product of coprime moduli.

## Usage

```javascript
import { solveCRT } from 'chinese-remainder-theorem-solver-kit';

// Solve x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7)
const { solution, modulus } = solveCRT([[2, 3], [3, 5], [2, 7]]);
console.log(solution); // 23
console.log(modulus);  // 105
```

The library also exports `solvePairwise` for systems where moduli need not be coprime, along with `gcd`, `lcm`, `modInverse`, and the `CRTError` class.

## Why this library exists

The Chinese Remainder Theorem is a classic algorithm, but implementing it correctly requires careful handling of modular inverses, negative remainders, and non-coprime moduli. This library provides a focused, dependency-free implementation with clear error messages. The trade-off is that it only handles integer congruences with positive moduli; it does not attempt to solve general polynomial systems or handle arbitrary precision beyond JavaScript's safe integer range.

## Awkward edge

When moduli are not pairwise coprime, the system may still be solvable. `solveCRT` rejects such systems with a `CRTError`, while `solvePairwise` combines them into a single congruence modulo the least common multiple, throwing only if the system is inconsistent. Choose the function that matches your problem.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

