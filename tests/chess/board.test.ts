import { parseFen, orientBoard } from '../../src/services/chess';

test('parseFen places pieces from rank 8 down', () => {
  const b = parseFen('1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8 b - - 2 52');
  expect(b).toHaveLength(8);
  b.forEach((row) => expect(row).toHaveLength(8));
  expect(b[0][1]).toBe('wQ');
  expect(b[3][1]).toBe('bK');
  expect(b[6][3]).toBe('wK');
  expect(b[2].every((s) => s === null)).toBe(true);
});

test('orientBoard black flips both axes without mutating input', () => {
  const b = parseFen('k7/8/8/8/8/8/8/7K w - - 0 1');
  const f = orientBoard(b, 'black');
  expect(f[0][0]).toBe('wK');
  expect(f[7][7]).toBe('bK');
  expect(b[0][0]).toBe('bK');
});

test('orientBoard white is identity', () => {
  const b = parseFen('k7/8/8/8/8/8/8/7K w - - 0 1');
  expect(orientBoard(b, 'white')).toEqual(b);
});

test('parseFen ignores the crazyhouse pocket', () => {
  const b = parseFen('rnbqkbnr/8/8/8/8/8/8/RNBQKBNR[Pp] w KQkq - 0 1');
  expect(b).toHaveLength(8);
  b.forEach((row) => expect(row).toHaveLength(8));
  expect(b[7][7]).toBe('wR');
});
