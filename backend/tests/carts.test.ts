import test from 'node:test';
import assert from 'node:assert/strict';
import { addItemSchema, emptyCart } from '../src/modules/carts.js';

test('rechaza fechas no ordenadas', () => assert.throws(() => addItemSchema.parse({ accommodationId: 'acc-001', checkIn: '2026-12-13', checkOut: '2026-12-10', guests: 2 })));
test('crea un carrito vacío consistente', () => assert.deepEqual(emptyCart('user-001').items, []));
