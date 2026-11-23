import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  solveCRT,
  solvePairwise,
  modInverse,
  gcd,
  lcm,
  CRTError
} from '../src/core.js';

test('gcd of positive numbers', () => {
  assert.equal(gcd(48, 18), 6);
  assert.equal(gcd(17, 5), 1);
  assert.equal(gcd(0, 5), 5);
  assert.equal(gcd(5, 0), 5);
  assert.equal(gcd(0, 0), 0);
});

test('lcm of positive numbers', () => {
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(21, 6), 42);
  assert.equal(lcm(0, 5), 0);
  assert.equal(lcm(5, 0), 0);
});

test('modInverse basic', () => {
  assert.equal(modInverse(3, 11), 4); // 3*4=12≡1 mod 11
  assert.equal(modInverse(10, 17), 12); // 10*12=120≡1 mod 17
  assert.equal(modInverse(1, 7), 1);
});

test('modInverse throws when no inverse exists', () => {
  assert.throws(() => modInverse(6, 9), CRTError);
});

test('modInverse handles modulo 1', () => {
  assert.equal(modInverse(0, 1), 0);
  assert.equal(modInverse(5, 1), 0);
});

test('solveCRT classic example', () => {
  // x ≡ 2 mod 3, x ≡ 3 mod 5, x ≡ 2 mod 7 -> x ≡ 23 mod 105
  const result = solveCRT([[2, 3], [3, 5], [2, 7]]);
  assert.deepEqual(result, { solution: 23, modulus: 105 });
});

test('solveCRT single congruence', () => {
  const result = solveCRT([[5, 7]]);
  assert.deepEqual(result, { solution: 5, modulus: 7 });
});

test('solveCRT normalises negative remainders', () => {
  const result = solveCRT([[-1, 5], [2, 3]]);
  // -1 ≡ 4 mod 5, 2 mod 3 -> x ≡ 14 mod 15
  assert.deepEqual(result, { solution: 14, modulus: 15 });
});

test('solveCRT throws on non-coprime moduli', () => {
  assert.throws(() => solveCRT([[1, 4], [2, 6]]), CRTError);
});

test('solveCRT throws on invalid input', () => {
  assert.throws(() => solveCRT([]), CRTError);
  assert.throws(() => solveCRT([[1, 0]]), CRTError);
  assert.throws(() => solveCRT([[1.5, 3]]), CRTError);
});

test('solvePairwise combines non-coprime moduli', () => {
  // x ≡ 2 mod 4, x ≡ 2 mod 12 -> x ≡ 2 mod 12
  const result = solvePairwise([[2, 4], [2, 12]]);
  assert.deepEqual(result, { solution: 2, modulus: 12 });
});

test('solvePairwise multiple non-coprime', () => {
  // x ≡ 1 mod 2, x ≡ 3 mod 4, x ≡ 5 mod 6 -> x ≡ 11 mod 12
  const result = solvePairwise([[1, 2], [3, 4], [5, 6]]);
  assert.deepEqual(result, { solution: 11, modulus: 12 });
});

test('solvePairwise throws on inconsistent system', () => {
  assert.throws(() => solvePairwise([[1, 2], [2, 4]]), CRTError);
});

test('solvePairwise normalises negative remainders', () => {
  const result = solvePairwise([[-1, 5], [2, 3]]);
  assert.deepEqual(result, { solution: 14, modulus: 15 });
});
