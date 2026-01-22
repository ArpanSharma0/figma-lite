(function () {
    const State = window.App.State;
    const CanvasRenderer = window.App.CanvasRenderer;
    const PanelsUI = window.App.PanelsUI;
    const TransformAction = window.App.TransformAction;
    const CanvasViewAction = window.App.CanvasViewAction;
    const ContentAction = window.App.ContentAction;
    const Utils = window.App.Utils;

    function setupEvents() {
        // Toolbar
        document.getElementById('tool-rect').onclick = () => ContentAction.create('rect');
        document.getElementById('tool-circle').onclick = () => ContentAction.create('circle');
        document.getElementById('tool-line').onclick = () => ContentAction.create('line');
        document.getElementById('tool-text').onclick = () => ContentAction.create('text');
        document.getElementById('tool-image').onclick = triggerImageUpload;

        // Actions
        document.getElementById('btn-save').onclick = () => { State.saveToLocalStorage(); alert('Saved'); };
        document.getElementById('btn-export-json').onclick = exportJSON;
        document.getElementById('btn-export-html').onclick = () => alert('HTML Export pending refactor'); // TODO: extract HTML gen logic

        // Layers
        document.getElementById('btn-layer-up').onclick = () => ContentAction.moveLayer(1);
        document.getElementById('btn-layer-down').onclick = () => ContentAction.moveLayer(-1);

        // Deletion
        if (document.getElementById('btn-delete-layer'))
            document.getElementById('btn-delete-layer').onclick = () => ContentAction.deleteSelected();
        if (document.getElementById('btn-delete-prop'))
            document.getElementById('btn-delete-prop').onclick = () => ContentAction.deleteSelected();

        // Alignment
        ['left', 'center', 'right', 'top', 'middle', 'bottom'].forEach(align => {
            const btn = document.getElementById(`align-${align}`);
            if (btn) btn.onclick = () => ContentAction.align(align);
        });

        // Inputs
        bindInputs();

        // Canvas Interactions
        window.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        window.addEventListener('wheel', (e) => CanvasViewAction.handleWheel(e), { passive: false });

        // Keyboard
        window.addEventListener('keydown', onKeyDown);
    }

    function triggerImageUpload() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (evt) => {
                    ContentAction.create('image', { src: evt.target.result });
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }

    function bindInputs() {
        const inputs = PanelsUI.inputs;

        const handler = (e) => {
            const target = e.target;
            const { selectedIds } = State.getState();
            if (selectedIds.length === 0) return;

            selectedIds.forEach(id => {
                const el = State.getState().elements.find(e => e.id === id);
                if (!el) return;

                if (target === inputs.x) el.x = parseInt(target.value);
                if (target === inputs.y) el.y = parseInt(target.value);
                if (target === inputs.width) el.width = Math.max(1, parseInt(target.value));
                if (target === inputs.height) el.height = Math.max(1, parseInt(target.value));
                if (target === inputs.rotation) el.rotation = parseInt(target.value);
                if (target === inputs.radius) el.styles.borderRadius = parseInt(target.value);
                if (target === inputs.opacity) el.styles.opacity = parseInt(target.value);
                if (target === inputs.bgColor) el.styles.backgroundColor = target.value;
                if (target === inputs.strokeColor) el.styles.strokeColor = target.value;
                if (target === inputs.strokeWidth) el.styles.strokeWidth = parseInt(target.value);

                if (target === inputs.text) el.text = target.value;
                if (target === inputs.color) el.styles.color = target.value;
                if (target === inputs.fontSize) el.styles.fontSize = parseInt(target.value);
            });

            State.notify();
        };

        Object.values(inputs).forEach(input => {
            if (input) {
                input.addEventListener('input', handler);
                input.addEventListener('change', () => State.pushHistory());
            }
        });
    }

    function onMouseDown(e) {
        if (e.target.closest('.panel') || e.target.closest('.toolbar')) return;

        if (e.button === 1 || (e.button === 0 && e.code === 'Space')) {
            CanvasViewAction.startPan(e.clientX, e.clientY);
            return;
        }

        if (e.target.classList.contains('resize-handle')) {
            TransformAction.startResize(e.target.dataset.handle, e.clientX, e.clientY);
            return;
        }

        const elNode = e.target.closest('.canvas-element');
        if (elNode) {
            const id = elNode.dataset.id;
            const { selectedIds } = State.getState();

            if (!selectedIds.includes(id) && !e.shiftKey) {
                State.setSelection([id]);
            } else if (e.shiftKey) {
                State.addToSelection(id);
            }

            TransformAction.startDrag(e.clientX, e.clientY);
        } else {
            if (!e.shiftKey) State.setSelection([]);
        }
    }

    function onMouseMove(e) {
        TransformAction.handleMove(e.clientX, e.clientY);
        CanvasViewAction.handleMove(e.clientX, e.clientY);
    }

    function onMouseUp(e) {
        TransformAction.end();
        CanvasViewAction.endPan();
    }

    function onKeyDown(e) {
        const key = e.key.toLowerCase();
        const meta = e.ctrlKey || e.metaKey;

        if (meta && key === 'z') {
            e.preventDefault();
            if (e.shiftKey) State.redo();
            else State.undo();
        }
        if (meta && key === 'y') {
            e.preventDefault();
            State.redo();
        }

        if (key === 'delete' || key === 'backspace') {
            const activeTag = document.activeElement.tagName;
            if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
            ContentAction.deleteSelected();
        }
    }

    function exportJSON() {
        const { elements } = State.getState();
        Utils.downloadFile(JSON.stringify(elements, null, 2), 'design.json', 'application/json');
    }

    // Init
    State.subscribe((appState) => {
        CanvasRenderer.render(appState);
        PanelsUI.update(appState);
    });

    const loaded = State.loadFromLocalStorage();
    const currentPan = State.getState().pan;

    // Center if new session OR if stored pan is default (0,0)
    if (!loaded || (currentPan.x === 0 && currentPan.y === 0)) {
        // Initial Center
        // We calculate available space based on CSS panel widths
        // Layers: 240px, Props: 260px
        const viewportW = window.innerWidth - 240 - 260;
        const viewportH = window.innerHeight - 40; // Toolbar height
        const canvasW = 800; // From Config
        const canvasH = 600;

        const cx = (viewportW - canvasW) / 2;
        const cy = (viewportH - canvasH) / 2;

        State.setPan(cx, cy);
    }

    setupEvents();
})();
