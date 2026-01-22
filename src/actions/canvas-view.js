(function () {
    const State = window.App.State;

    class CanvasViewAction {
        constructor() {
            this.isPanning = false;
            this.dragStart = { x: 0, y: 0 };
            this.initialPan = { x: 0, y: 0 };
        }

        startPan(x, y) {
            this.isPanning = true;
            this.dragStart = { x, y };
            this.initialPan = { ...State.getState().pan };
            document.body.style.cursor = 'grabbing';
        }

        handleMove(x, y) {
            if (!this.isPanning) return;

            const dx = x - this.dragStart.x;
            const dy = y - this.dragStart.y;

            State.setPan(this.initialPan.x + dx, this.initialPan.y + dy);
        }

        endPan() {
            if (this.isPanning) {
                State.saveToLocalStorage();
            }
            this.isPanning = false;
            document.body.style.cursor = 'default';
        }

        handleWheel(e) {
            e.preventDefault();

            if (e.ctrlKey || e.metaKey) {
                // Zoom
                const { zoom } = State.getState();
                const delta = -e.deltaY * 0.001;
                State.setZoom(zoom + delta);
            } else {
                // Pan
                const { pan } = State.getState();
                State.setPan(pan.x - e.deltaX, pan.y - e.deltaY);
            }
        }
    }

    window.App.CanvasViewAction = new CanvasViewAction();
})();
