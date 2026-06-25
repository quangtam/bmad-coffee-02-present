/**
 * Typewriter Engine
 * Variable speed + imperfections for realism
 * Supports onChar callback for auto-scroll integration
 */

class Typewriter {
  constructor(element, options = {}) {
    this.element = element;
    this.speed = options.speed || 30;
    this.variance = options.variance || 15;
    this.pauseOnPunctuation = options.pauseOnPunctuation !== false;
    this.showCursor = options.cursor !== false;
    this.onChar = options.onChar || null;
    this._abort = false;
  }

  async type(text) {
    this._abort = false;
    this.element.textContent = '';

    if (this.showCursor) this._addCursor();

    for (let i = 0; i < text.length; i++) {
      if (this._abort) break;

      const char = text[i];
      this._insertChar(char);

      // Notify for scroll
      if (this.onChar) this.onChar(char, i);

      let delay = this.speed + (Math.random() * this.variance * 2 - this.variance);

      // Natural pauses
      if (this.pauseOnPunctuation && '.!?:'.includes(char)) {
        delay += 180 + Math.random() * 250;
      }
      if (char === ',') delay += 60 + Math.random() * 80;
      if (char === ' ') delay = Math.max(8, delay * 0.4);
      // Occasional "thinking" pause
      if (Math.random() < 0.02) delay += 300 + Math.random() * 200;

      await this._wait(delay);
    }

    if (this.showCursor) this._removeCursor();
  }

  stop() { this._abort = true; }

  _insertChar(char) {
    const cursorEl = this.element.querySelector('.cursor');
    if (cursorEl) {
      cursorEl.before(document.createTextNode(char));
    } else {
      this.element.textContent += char;
    }
  }

  _addCursor() {
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    this.element.appendChild(cursor);
  }

  _removeCursor() {
    const cursor = this.element.querySelector('.cursor');
    if (cursor) cursor.remove();
  }

  _wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

window.Typewriter = Typewriter;
