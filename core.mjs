export function createRing(capacity = 4) {
  if (!Number.isInteger(capacity) || capacity < 2 || capacity > 8) throw new RangeError('Choose 2–8 slots.');
  return {capacity, slots: Array(capacity).fill(null), fill: 0, extract: 0, count: 0,
    nextId: 1, sent: 0, blocked: 0, message: 'Empty ring. Both pointers begin at slot 1.'};
}

export function enqueue(state, payload) {
  if (!Number.isInteger(payload) || payload < 1 || payload > 1006) throw new RangeError('Payload must be 1–1006 whole bytes.');
  if (state.count === state.capacity) return {...state, blocked: state.blocked + 1,
    message: 'Full: producer waits. No slot was overwritten and neither pointer moved.'};
  const slots = [...state.slots];
  slots[state.fill] = {id: state.nextId, payload, bytes: payload + 4};
  return {...state, slots, fill: (state.fill + 1) % state.capacity, count: state.count + 1,
    nextId: state.nextId + 1,
    message: `Network program placed message ${state.nextId} (${payload + 4} bytes) in slot ${state.fill + 1}.`};
}

export function extract(state) {
  if (state.count === 0) return {...state, message: 'Empty: handler waits. Neither pointer moved.'};
  const message = state.slots[state.extract];
  const slots = [...state.slots];
  slots[state.extract] = null;
  return {...state, slots, extract: (state.extract + 1) % state.capacity,
    count: state.count - 1, sent: state.sent + 1,
    message: `Handler extracted message ${message.id} (${message.bytes} bytes) from slot ${state.extract + 1}.`};
}

export function wrapExample() {
  let state = createRing(3);
  for (const payload of [1006, 80, 12]) state = enqueue(state, payload);
  state = extract(state);
  return enqueue(state, 300);
}
