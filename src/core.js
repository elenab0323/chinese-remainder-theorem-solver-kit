/**
 * Error thrown when a system of congruences has no solution.
 */
export class CRTError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CRTError';
  }
}

/**
 * Compute the greatest common divisor of two non-negative integers.
 * Uses the Euclidean algorithm.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

/**
 * Compute the least common multiple of two integers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function lcm(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

/**
 * Compute the modular inverse of a modulo m using the extended Euclidean algorithm.
 * Assumes gcd(a, m) === 1, otherwise throws CRTError.
 * @param {number} a
 * @param {number} m
 * @returns {number} the inverse in [0, m)
 */
export function modInverse(a, m) {
  if (!Number.isInteger(a) || !Number.isInteger(m)) {
    throw new CRTError('modInverse requires integer arguments');
  }
  if (m <= 0) {
    throw new CRTError('modInverse modulus must be positive');
  }
  a = ((a % m) + m) % m;
  if (a === 0 && m === 1) {
    // Special case: modulo 1, every integer is congruent to 0, inverse is 0.
    return 0;
  }
  if (a === 0) {
    throw new CRTError(`No inverse for ${a} modulo ${m}`);
  }
  let [old_r, r] = [a, m];
  let [old_s, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  if (old_r !== 1) {
    throw new CRTError(`No inverse for ${a} modulo ${m}: gcd is ${old_r}`);
  }
  return ((old_s % m) + m) % m;
}

/**
 * Solve a system of congruences x ≡ r_i (mod m_i) where the moduli are pairwise coprime.
 * Uses the standard constructive CRT formula.
 *
 * @param {Array<[number, number]>} congruences - array of [remainder, modulus] pairs
 * @returns {{ solution: number, modulus: number }} the unique solution in [0, modulus)
 * @throws {CRTError} if the moduli are not pairwise coprime or inputs are invalid
 */
export function solveCRT(congruences) {
  if (!Array.isArray(congruences) || congruences.length === 0) {
    throw new CRTError('At least one congruence is required');
  }

  // Validate and normalise each pair.
  const pairs = congruences.map((pair, idx) => {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new CRTError(`Congruence at index ${idx} must be a [remainder, modulus] pair`);
    }
    let [remainder, modulus] = pair;
    if (!Number.isInteger(remainder) || !Number.isInteger(modulus)) {
      throw new CRTError(`Congruence at index ${idx} must have integer remainder and modulus`);
    }
    if (modulus <= 0) {
      throw new CRTError(`Modulus at index ${idx} must be positive`);
    }
    // Normalise remainder into [0, modulus)
    remainder = ((remainder % modulus) + modulus) % modulus;
    return [remainder, modulus];
  });

  // Check pairwise coprimality and compute product of moduli.
  let product = 1;
  for (let i = 0; i < pairs.length; i++) {
    const [ , mi] = pairs[i];
    for (let j = i + 1; j < pairs.length; j++) {
      const [ , mj] = pairs[j];
      if (gcd(mi, mj) !== 1) {
        throw new CRTError(`Moduli ${mi} and ${mj} are not coprime`);
      }
    }
    product *= mi;
  }

  // Constructive solution.
  let solution = 0;
  for (const [ri, mi] of pairs) {
    const Mi = product / mi;
    const inv = modInverse(Mi, mi);
    solution = (solution + ri * Mi * inv) % product;
  }
  // Ensure non-negative.
  solution = ((solution % product) + product) % product;

  return { solution, modulus: product };
}

/**
 * Solve a system of congruences where moduli need not be pairwise coprime.
 * This function reduces the system to a single congruence if possible, using the
 * fact that x ≡ a (mod m) and x ≡ b (mod n) are simultaneously solvable iff
 * a ≡ b (mod gcd(m,n)), and then the combined modulus is lcm(m,n).
 *
 * If the system is inconsistent, throws CRTError.
 * The returned solution is the unique solution modulo the lcm of all moduli.
 *
 * @param {Array<[number, number]>} congruences
 * @returns {{ solution: number, modulus: number }}
 */
export function solvePairwise(congruences) {
  if (!Array.isArray(congruences) || congruences.length === 0) {
    throw new CRTError('At least one congruence is required');
  }

  // Normalise inputs.
  const pairs = congruences.map((pair, idx) => {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new CRTError(`Congruence at index ${idx} must be a [remainder, modulus] pair`);
    }
    let [remainder, modulus] = pair;
    if (!Number.isInteger(remainder) || !Number.isInteger(modulus)) {
      throw new CRTError(`Congruence at index ${idx} must have integer remainder and modulus`);
    }
    if (modulus <= 0) {
      throw new CRTError(`Modulus at index ${idx} must be positive`);
    }
    remainder = ((remainder % modulus) + modulus) % modulus;
    return [remainder, modulus];
  });

  // Start with the first congruence as the current combined congruence.
  let [currentRem, currentMod] = pairs[0];

  for (let i = 1; i < pairs.length; i++) {
    const [nextRem, nextMod] = pairs[i];
    const g = gcd(currentMod, nextMod);

    // Check consistency: currentRem ≡ nextRem (mod g)
    if (((currentRem - nextRem) % g) !== 0) {
      throw new CRTError(
        `Inconsistent congruences: ${currentRem} mod ${currentMod} and ${nextRem} mod ${nextMod}`
      );
    }

    // Combine: find t such that currentRem + currentMod * t ≡ nextRem (mod nextMod)
    // i.e. currentMod * t ≡ nextRem - currentRem (mod nextMod)
    const diff = nextRem - currentRem;
    const reducedMod = nextMod / g;
    const inv = modInverse(currentMod / g, reducedMod);
    const t = ((diff / g) * inv) % reducedMod;

    // New modulus is lcm(currentMod, nextMod)
    const newMod = lcm(currentMod, nextMod);
    // New remainder is currentRem + currentMod * t, normalised.
    let newRem = (currentRem + currentMod * t) % newMod;
    newRem = ((newRem % newMod) + newMod) % newMod;

    currentRem = newRem;
    currentMod = newMod;
  }

  return { solution: currentRem, modulus: currentMod };
}
