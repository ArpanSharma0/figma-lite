(function () {
    const CONFIG = window.App.Config;

    class StateManager {
        constructor() {
            this.elements = [];
            this.selectedIds = [];
            this.zoom = 1;
            this.pan = { x: 0, y: 0 };

            // History
            this.history = [];
            this.historyIndex = -1;

            // Listeners
            this.listeners = [];
        }

        getState() {
            return {
                elements: this.elements,
                selectedIds: this.selectedIds,
                zoom: this.zoom,
                pan: this.pan
            };
        }

        // --- Actions ---

        setElements(elements) {
            this.elements = elements;
            this.notify();
        }

        updateElement(id, props) {
            const el = this.elements.find(e => e.id === id);
            if (el) {
                Object.assign(el, props);
                this.notify();
            }
        }

        setSelection(ids) {
            this.selectedIds = ids;
            this.notify();
        }

        addToSelection(id) {
            if (!this.selectedIds.includes(id)) {
                this.selectedIds.push(id);
                this.notify();
            }
        }

        removeFromSelection(id) {
            this.selectedIds = this.selectedIds.filter(sid => sid !== id);
            this.notify();
        }

        setZoom(val) {
            this.zoom = Math.min(Math.max(CONFIG.ZOOM_MIN, val), CONFIG.ZOOM_MAX);
            this.notify();
        }

        setPan(x, y) {
            this.pan = { x, y };
            this.notify();
        }

        // --- History ---

        pushHistory() {
            // Remove redo stack
            if (this.historyIndex < this.history.length - 1) {
                this.history = this.history.slice(0, this.historyIndex + 1);
            }

            const snapshot = JSON.stringify(this.elements);
            // Avoid duplicate pushes
            if (this.historyIndex >= 0 && this.history[this.historyIndex] === snapshot) return;

            this.history.push(snapshot);
            this.historyIndex = this.history.length - 1;

            if (this.history.length > 50) {
                this.history.shift();
                this.historyIndex--;
            }
        }

        undo() {
            if (this.historyIndex > 0) {
                this.historyIndex--;
                this.elements = JSON.parse(this.history[this.historyIndex]);
                this.selectedIds = []; // Clear selection for safety
                this.notify();
            }
        }

        redo() {
            if (this.historyIndex < this.history.length - 1) {
                this.historyIndex++;
                this.elements = JSON.parse(this.history[this.historyIndex]);
                this.selectedIds = [];
                this.notify();
            }
        }

        // --- Persistence ---
        saveToLocalStorage() {
            const data = {
                elements: this.elements,
                zoom: this.zoom,
                pan: this.pan
            };
            localStorage.setItem('figma-lite-state', JSON.stringify(data));
        }

        loadFromLocalStorage() {
            const saved = localStorage.getItem('figma-lite-state');
            if (saved) {
                const data = JSON.parse(saved);
                this.elements = data.elements || [];
                this.zoom = data.zoom || 1;
                this.pan = data.pan || { x: 0, y: 0 };
                this.pushHistory(); // Initial state
                this.notify();
                return true;
            }
            this.pushHistory(); // Initial state
            this.notify();
            return false;
        }

        // --- Pub/Sub ---

        subscribe(callback) {
            this.listeners.push(callback);
        }

        notify() {
            this.listeners.forEach(cb => cb(this.getState()));
        }
    }

    window.App.State = new StateManager();
})();
