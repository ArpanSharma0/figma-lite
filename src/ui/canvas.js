(function () {
    class CanvasRenderer {
        constructor() {
            this.canvas = document.getElementById('canvas');
        }

        render(appState) {
            const { elements, selectedIds, zoom, pan } = appState;

            // Transform
            this.canvas.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`;

            // Elements
            this.canvas.innerHTML = '';

            elements.forEach(el => {
                const domEl = this.createElNode(el, selectedIds.includes(el.id));
                this.canvas.appendChild(domEl);
            });
        }

        createElNode(el, isSelected) {
            const domEl = document.createElement('div');
            domEl.classList.add('canvas-element');
            domEl.dataset.id = el.id;

            if (isSelected) {
                domEl.classList.add('selected');
                this.addHandles(domEl);
            }

            this.applyStyles(domEl, el);
            return domEl;
        }

        applyStyles(domEl, el) {
            domEl.style.transform = `translate(${el.x}px, ${el.y}px) rotate(${el.rotation}deg)`;
            domEl.style.width = `${el.width}px`;
            domEl.style.height = `${el.height}px`;
            domEl.style.zIndex = el.zIndex;

            domEl.style.backgroundColor = el.styles.backgroundColor;
            domEl.style.opacity = (el.styles.opacity / 100).toString();
            domEl.style.borderRadius = `${el.styles.borderRadius}px`;

            if (el.styles.strokeWidth > 0) {
                domEl.style.border = `${el.styles.strokeWidth}px solid ${el.styles.strokeColor}`;
            } else {
                domEl.style.border = 'none';
            }

            if (el.type === 'image' && el.src) {
                domEl.style.backgroundImage = `url(${el.src})`;
                domEl.style.backgroundSize = 'cover';
                domEl.style.backgroundPosition = 'center';
                domEl.style.backgroundColor = 'transparent';
            }

            if (el.type === 'text') {
                domEl.innerText = el.text;
                domEl.style.color = el.styles.color;
                domEl.style.fontSize = `${el.styles.fontSize}px`;
                domEl.style.display = 'flex';
                domEl.style.alignItems = 'center';
                domEl.style.justifyContent = 'center';
                domEl.style.overflow = 'hidden';

                if (domEl.classList.contains('selected')) {
                    this.addHandles(domEl);
                }
            }
        }

        addHandles(domEl) {
            ['tl', 'tr', 'bl', 'br'].forEach(h => {
                if (!domEl.querySelector(`.handle-${h}`)) {
                    const handle = document.createElement('div');
                    handle.className = `resize-handle handle-${h}`;
                    handle.dataset.handle = h;
                    domEl.appendChild(handle);
                }
            });
        }
    }

    window.App.CanvasRenderer = new CanvasRenderer();
})();
