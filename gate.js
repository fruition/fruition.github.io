const sessionKey = 'fru_pass_auth';
const sessionLength = 7 * 24 * 60 * 60 * 1000;
const previousPasswordHash = 2636851616;
const gate = document.querySelector('#access-gate');
const content = document.querySelector('#launchpad');
const form = document.querySelector('#access-form');
const input = document.querySelector('#access-password');
const error = document.querySelector('#access-error');

function passwordHash(password) {
  let hash = 5381;
  for (let offset = 0; offset < password.length; offset++) {
    hash = (hash * 33 + password.charCodeAt(offset)) >>> 0;
  }
  return hash;
}

function showLaunchpad() {
  const moveFocus = gate.contains(document.activeElement);
  gate.hidden = true;
  content.hidden = false;
  content.inert = false;

  if (moveFocus) {
    const main = document.querySelector('#main');
    main.tabIndex = -1;
    main.focus();
  }
}

try {
  const session = JSON.parse(localStorage.getItem(sessionKey));
  if (session?.exp > Date.now()) showLaunchpad();
} catch {
  // The form still works when browser storage is unavailable.
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (passwordHash(input.value.trim()) !== previousPasswordHash) {
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.value = '';
    input.focus();
    return;
  }

  try {
    localStorage.setItem(sessionKey, JSON.stringify({ exp: Date.now() + sessionLength }));
  } catch {
    // Unlock the current page without persisting a session.
  }
  showLaunchpad();
});
