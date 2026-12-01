// input.js - keyboard and mouse state for the skiff controls.
export function createInputState() {
  return {
    keys: new Set(),
    mouseX: 880,
    mouseY: 360,
    mouseDown: false,
    pressed: new Set(),
  };
}

export function attachInputListeners(input, canvas, onAnyKey) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    if (onAnyKey) onAnyKey(key);
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener("mousedown", () => { input.mouseDown = true; });
  window.addEventListener("mouseup", () => { input.mouseDown = false; });
}

export function readMoveVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has("a") || input.keys.has("arrowleft")) x -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) x += 1;
  if (input.keys.has("w") || input.keys.has("arrowup")) y -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) y += 1;
  const length = Math.hypot(x, y);
  if (length > 0) { x /= length; y /= length; }
  return { x, y };
}

export function isFireHeld(input) {
  return input.mouseDown || input.keys.has(" ");
}

export function wasPressed(input, key) {
  return input.pressed.has(key);
}

export function clearPressedKeys(input) {
  input.pressed.clear();
}
