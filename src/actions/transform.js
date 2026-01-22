(function () {
    const State = window.App.State;

    class TransformAction {
        constructor() {
            this.isDragging = false;
            this.isResizing = false;
            this.resizeHandle = null;
            this.dragStart = { x: 0, y: 0 };
            this.initialMap = {};
        }

        startDrag(x, y) {
            this.isDragging = true;
            this.dragStart = { x, y };
            this.snapshotInitials();
        }

        startResize(handle, x, y) {
            this.isResizing = true;
            this.resizeHandle = handle;
            this.dragStart = { x, y };
            this.snapshotInitials();
        }

        snapshotInitials() {
            const { elements, selectedIds } = State.getState();
            this.initialMap = {};
            elements.forEach(el => {
                if (selectedIds.includes(el.id)) {
                    this.initialMap[el.id] = { ...el };
                }
            });
        }

        handleMove(clientX, clientY) {
            if (!this.isDragging && !this.isResizing) return;

            const { zoom } = State.getState();
            const dx = (clientX - this.dragStart.x) / zoom;
            const dy = (clientY - this.dragStart.y) / zoom;

            const { elements } = State.getState();
            let changed = false;

            Object.keys(this.initialMap).forEach(id => {
                const el = elements.find(e => e.id === id);
                const init = this.initialMap[id];
                if (!el || !init) return;

                if (this.isDragging) {
                    el.x = init.x + dx;
                    el.y = init.y + dy;
                    changed = true;
                } else if (this.isResizing) {
                    let { x, y, width, height } = init;
                    switch (this.resizeHandle) {
                        case 'br': width += dx; height += dy; break;
                        case 'bl': width -= dx; height += dy; x += dx; break;
                        case 'tr': width += dx; height -= dy; y += dy; break;
                        case 'tl': width -= dx; height -= dy; x += dx; y += dy; break;
                    }
                    el.width = Math.max(1, width);
                    el.height = Math.max(1, height);
                    el.x = x;
                    el.y = y;
                    changed = true;
                }
            });

            if (changed) State.notify();
        }

        end() {
            if (this.isDragging || this.isResizing) {
                State.saveToLocalStorage();
                State.pushHistory();
            }
            this.isDragging = false;
            this.isResizing = false;
            this.resizeHandle = null;
            this.initialMap = {};
        }
    }

    window.App.TransformAction = new TransformAction();
})();
