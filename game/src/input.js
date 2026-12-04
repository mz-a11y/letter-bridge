// input.js — keyboard and mouse input for Letter Bridge.
// Typing letters fills the guess box, ENTER plays the word, BACKSPACE
// deletes a letter, and every on-screen button works with a mouse click.

export function bindInput(root, hooks) {
  // hooks: { onSubmit(word), onHint(), onStart(), onAgain(), onDraft(word) }
  root.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.id === 'start-button' && hooks.onStart) hooks.onStart();
    if (target.id === 'again-button' && hooks.onAgain) hooks.onAgain();
    if (target.id === 'play-button' && hooks.onSubmit) {
      const input = root.querySelector('#guess-input');
      hooks.onSubmit(input ? input.value : '');
    }
    if (target.id === 'hint-button' && hooks.onHint) hooks.onHint();
    if (target.id === 'backspace-key') {
      const input = root.querySelector('#guess-input');
      if (input) {
        input.value = input.value.slice(0, -1);
        input.focus();
        if (hooks.onDraft) hooks.onDraft(input.value);
      }
    }
    if (target.dataset && target.dataset.letter) {
      const input = root.querySelector('#guess-input');
      if (input && input.value.length < 4) {
        input.value = (input.value + target.dataset.letter).toLowerCase();
        input.focus();
        if (hooks.onDraft) hooks.onDraft(input.value);
      }
    }
  });

  root.addEventListener('input', (event) => {
    if (event.target && event.target.id === 'guess-input' && hooks.onDraft) {
      hooks.onDraft(event.target.value);
    }
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const input = root.querySelector('#guess-input');
      if (input && hooks.onSubmit) {
        event.preventDefault();
        hooks.onSubmit(input.value);
      }
    }
  });
  // Note: letters are typed by the browser into the focused guess box
  // itself — no global key handler, or every letter would appear twice.
}
