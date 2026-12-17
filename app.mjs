import {createRing, enqueue, extract, wrapExample} from './core.mjs';
const $ = id => document.getElementById(id);
let state = createRing(), history = [state.message];
function render() {
  $('occupancy').textContent = `${state.count} / ${state.capacity}`;
  $('reserved').textContent = (state.capacity * 1024).toLocaleString('en-US');
  $('sent').textContent = state.sent;
  $('blocked').textContent = state.blocked;
  $('status').textContent = state.message;
  $('pointers').textContent = `Filling pointer: slot ${state.fill + 1}. Extracting pointer: slot ${state.extract + 1}. ${state.fill === state.extract ? 'Pointers coincide: occupancy distinguishes full from empty.' : 'Pointers advance independently.'}`;
  $('slots').replaceChildren(...state.slots.map((message, index) => {
    const li = document.createElement('li'); li.className = `slot${message ? ' occupied' : ''}`;
    const title = document.createElement('strong'); title.textContent = `Slot ${index + 1}`;
    const pointers = document.createElement('div'); pointers.className = 'pointers';
    pointers.textContent = [index === state.fill ? 'FILL next' : '', index === state.extract ? 'EXTRACT next' : ''].filter(Boolean).join(' · ') || 'No pointer';
    const info = document.createElement('p');
    info.textContent = message ? `Message ${message.id} · ${message.payload} payload + 4 overhead = ${message.bytes} bytes. ${1024 - message.bytes} bytes unused.` : 'Empty · 1,024 bytes available.';
    li.append(title, pointers, info); return li;
  }));
  $('trace').replaceChildren(...history.slice(-8).map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
}
function act(fn) {
  try { state = fn(); $('error').textContent = ''; history.push(state.message); history = history.slice(-8); render(); }
  catch (error) { $('error').textContent = error.message; }
}
$('enqueue-form').addEventListener('submit', event => {
  event.preventDefault();
  act(() => { if (!$('payload').value.trim()) throw new Error('Enter a payload size.'); return enqueue(state, Number($('payload').value)); });
});
$('extract').addEventListener('click', () => act(() => extract(state)));
$('reset').addEventListener('click', () => { history = []; $('payload').value = '1006'; act(() => createRing(Number($('capacity').value))); });
$('example').addEventListener('click', () => {
  $('capacity').value = '3'; $('payload').value = '300'; history = ['Example: fill messages 1, 2 and 3; extract message 1; then fill message 4 in slot 1.'];
  act(() => wrapExample());
});
render();
