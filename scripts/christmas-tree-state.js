export const ornaments = [
  ['cherry', 'Cherry bauble', '●'], ['cream', 'Cream bauble', '●'],
  ['gold', 'Gold bauble', '●'], ['candy', 'Candy cane', 'ʃ'],
  ['bow', 'Ribbon bow', '⋈'], ['star', 'Star topper', '★'],
];
export function createState() {
  const slots = Array(25).fill(null);
  const history = [];
  return {
    slots,
    get canUndo() { return history.length > 0; },
    place(index, item) {
      if (!Number.isInteger(index) || index < 0 || index > 24) return false;
      if (item !== null && !ornaments.some(([id]) => id === item)) return false;
      if (item && ((index === 24) !== (item === 'star'))) return false;
      if (slots[index] === item) return false;
      history.push([index, slots[index]]);
      slots[index] = item;
      return true;
    },
    undo() {
      const last = history.pop();
      if (last) {
        const [index, item] = last;
        slots[index] = item;
      }
    },
    reset() { slots.fill(null); history.length = 0; },
  };
}
