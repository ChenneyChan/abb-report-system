const charIsLetter = (c: string) => {
  return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')
}

const charSub = (C1: string, C2: string) => {
  const c1 = C1.toLowerCase()
  const c2 = C2.toLowerCase()

  const charValueMap = {
    a: 0,
    b: 1,
    c: 2,
    d: 3,
    e: 4,
    f: 5,
    g: 6,
    h: 7,
    i: 8,
    j: 9,
    k: 10,
    l: 11,
    m: 12,
    n: 13,
    o: 14,
    p: 15,
    q: 16,
    r: 17,
    s: 18,
    t: 19,
    u: 20,
    v: 21,
    w: 22,
    x: 23,
    y: 24,
    z: 25
  }

  return charValueMap[c1] - charValueMap[c2]
}

export function parseIndex(charIndex: string): number[] | null {
  const position = charIndex.trim()
  if (position.length < 2) {
    return null
  }
  let letterSize = 0
  for (let i = 0; i < position.length; i++) {
    const c = position[i]
    if (!charIsLetter(c)) {
      break
    }
    letterSize++
  }
  if (letterSize === 0 || letterSize > 2) {
    return null
  }
  let colIndex = 0
  for (let i = 0; i < letterSize; i++) {
    const value = charSub(position[i], 'A')
    colIndex = colIndex * charSub('Z', 'A') + value
  }

  const number = position.substring(letterSize)
  const rowIndex = parseInt(number) - 1

  return [rowIndex, colIndex]
}

// let value = parseIndex('B11')
// if (value != null) {
//   console.log(value)
// }
