/**
 * Demo Engine for BMAD Presentation
 * Controls Party Mode and Agent Builder simulations
 * Trigger: Enter/Space/Click advances to next step
 * Auto-scrolls container as content is added
 */

class DemoEngine {
  constructor() {
    this.currentDemo = null;
    this.currentStep = 0;
    this.isRunning = false;
    this.typewriter = null;
    this.demos = {};
  }

  register(name, config) {
    this.demos[name] = config;
  }

  start(name) {
    if (!this.demos[name]) return;
    this.currentDemo = name;
    this.currentStep = -1;
    this.isRunning = true;
    const config = this.demos[name];
    if (config.onStart) config.onStart();
  }

  async next() {
    if (!this.isRunning || !this.currentDemo) return false;
    const config = this.demos[this.currentDemo];
    this.currentStep++;

    if (this.currentStep >= config.steps.length) {
      this.isRunning = false;
      if (config.onComplete) config.onComplete();
      return false;
    }

    const step = config.steps[this.currentStep];
    await this._executeStep(step);
    return true;
  }

  reset(name) {
    if (name && this.demos[name] && this.demos[name].onReset) {
      this.demos[name].onReset();
    }
    this.currentStep = -1;
    this.isRunning = false;
    this.currentDemo = null;
  }

  async _executeStep(step) {
    switch (step.type) {
      case 'agent-message':
        await this._showAgentMessage(step);
        break;
      case 'code-block':
        await this._showCodeBlock(step);
        break;
      case 'prompt':
        await this._showPrompt(step);
        break;
      case 'progress':
        await this._showProgress(step);
        break;
      case 'status':
        this._showStatus(step);
        break;
      case 'file-appear':
        this._showFileAppear(step);
        break;
    }
  }

  /**
   * Auto-scroll a container to bottom smoothly
   */
  _autoScroll(container) {
    if (!container) return;
    // Use requestAnimationFrame for smooth scroll after DOM update
    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    });
  }

  /**
   * Find the scrollable parent of an element
   */
  _getScrollParent(element) {
    if (!element) return null;
    let parent = element.parentElement;
    while (parent) {
      const style = getComputedStyle(parent);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return parent;
      }
      parent = parent.parentElement;
    }
    return null;
  }

  async _showAgentMessage(step) {
    const container = document.getElementById(step.container || 'chat-container');
    if (!container) return;

    const msg = document.createElement('div');
    msg.className = 'chat-message';
    msg.innerHTML = `
      <div class="chat-avatar">${step.avatar}</div>
      <div class="chat-content">
        <div class="chat-agent-name ${step.agentClass}">${step.agentName}</div>
        <div class="chat-text" id="msg-${this.currentStep}"></div>
      </div>
    `;
    container.appendChild(msg);

    await this._wait(50);
    msg.classList.add('visible');

    // Auto-scroll after message appears
    const scrollParent = this._getScrollParent(container) || container.closest('.terminal-body');
    this._autoScroll(scrollParent);

    // Show loading dots
    const textEl = msg.querySelector('.chat-text');
    textEl.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';

    // Variable think time per agent
    const thinkTime = step.thinkTime || (800 + Math.random() * 1200);
    await this._wait(thinkTime);

    // Clear loading, start typewriter
    textEl.innerHTML = '';
    this.typewriter = new Typewriter(textEl, {
      speed: step.typeSpeed || 25,
      variance: 12,
      cursor: true,
      onChar: () => {
        // Auto-scroll during typing
        this._autoScroll(scrollParent);
      }
    });

    await this.typewriter.type(step.text);

    // Final scroll after complete
    this._autoScroll(scrollParent);
  }

  async _showCodeBlock(step) {
    const container = document.getElementById(step.container);
    if (!container) return;

    const scrollParent = this._getScrollParent(container) || container.closest('.ide-main');

    for (const line of step.lines) {
      const lineEl = document.createElement('div');
      lineEl.className = 'code-line';
      lineEl.innerHTML = line;
      container.appendChild(lineEl);
      await this._wait(60 + Math.random() * 40);
      lineEl.classList.add('visible');
      this._autoScroll(scrollParent);
    }
  }

  async _showPrompt(step) {
    const container = document.getElementById(step.container);
    if (!container) return;

    const scrollParent = this._getScrollParent(container) || container.closest('.ide-main') || container.closest('.terminal-body');

    const promptEl = document.createElement('div');
    promptEl.className = 'prompt-input';
    promptEl.innerHTML = `
      <span class="prompt-prefix">${step.prefix || '>'}</span>
      <span class="prompt-text" id="prompt-text-${this.currentStep}"></span>
    `;
    container.appendChild(promptEl);

    this._autoScroll(scrollParent);

    const textEl = promptEl.querySelector('.prompt-text');
    this.typewriter = new Typewriter(textEl, {
      speed: step.typeSpeed || 40,
      variance: 18,
      cursor: true,
      onChar: () => this._autoScroll(scrollParent)
    });
    await this.typewriter.type(step.text);

    this._autoScroll(scrollParent);
  }

  async _showProgress(step) {
    const bar = document.getElementById(step.elementId);
    if (!bar) return;
    bar.classList.add('visible');
    const fill = bar.querySelector('.progress-bar-fill');
    if (fill) {
      await this._wait(100);
      fill.style.width = (step.percentage || 100) + '%';
    }
  }

  _showStatus(step) {
    const el = document.getElementById(step.elementId);
    if (el) {
      el.innerHTML = step.html;
      el.style.opacity = '1';
    }
  }

  _showFileAppear(step) {
    const el = document.getElementById(step.elementId);
    if (el) {
      el.style.opacity = '1';
      el.classList.add('active');
    }
  }

  _wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export
window.demoEngine = new DemoEngine();
