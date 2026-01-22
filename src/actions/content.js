(function () {
    const State = window.App.State;
    const Utils = window.App.Utils;
    const CONFIG = window.App.Config;
    const DEFAULTS = window.App.Defaults;

    class ContentAction {

        create(type, extraData = {}) {
            const { pan, zoom, elements } = State.getState();
            const id = Utils.generateId();

            const cx = (CONFIG.CANVAS_WIDTH / 2 - pan.x) / zoom;
            const cy = (CONFIG.CANVAS_HEIGHT / 2 - pan.y) / zoom;

            let defaults = {};
            if (type === 'rect') defaults = { ...DEFAULTS.RECT };
            if (type === 'circle') defaults = { ...DEFAULTS.CIRCLE };
            if (type === 'line') defaults = { ...DEFAULTS.LINE };
            if (type === 'text') defaults = { ...DEFAULTS.TEXT };
            if (type === 'image') defaults = { ...DEFAULTS.IMAGE };

            const newEl = {
                id,
                type,
                x: cx - (defaults.width / 2),
                y: cy - (defaults.height / 2),
                width: defaults.width,
                height: defaults.height,
                rotation: 0,
                zIndex: elements.length + 1,
                styles: {
                    backgroundColor: defaults.fill || 'transparent',
                    color: defaults.color || '#000000',
                    fontSize: defaults.fontSize || 16,
                    borderRadius: type === 'circle' ? 500 : 0,
                    opacity: 100,
                    strokeColor: '#000000',
                    strokeWidth: 0
                },
                text: defaults.text || '',
                ...extraData
            };

            State.setElements([...elements, newEl]);
            State.setSelection([id]);
            State.pushHistory();
            State.saveToLocalStorage();
        }

        deleteSelected() {
            const { elements, selectedIds } = State.getState();
            const remaining = elements.filter(el => !selectedIds.includes(el.id));
            State.setElements(remaining);
            State.setSelection([]);
            State.pushHistory();
            State.saveToLocalStorage();
        }

        moveLayer(dir) {
            const { elements, selectedIds } = State.getState();
            if (selectedIds.length !== 1) return;

            const id = selectedIds[0];
            const idx = elements.findIndex(el => el.id === id);

            if (idx === -1) return;

            const newElements = [...elements];
            if (dir > 0 && idx < newElements.length - 1) {
                [newElements[idx], newElements[idx + 1]] = [newElements[idx + 1], newElements[idx]];
            } else if (dir < 0 && idx > 0) {
                [newElements[idx], newElements[idx - 1]] = [newElements[idx - 1], newElements[idx]];
            }

            newElements.forEach((el, i) => el.zIndex = i + 1);

            State.setElements(newElements);
            State.pushHistory();
            State.saveToLocalStorage();
        }

        align(type) {
            const { elements, selectedIds } = State.getState();
            const selected = elements.filter(el => selectedIds.includes(el.id));
            if (selected.length === 0) return;

            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            selected.forEach(el => {
                minX = Math.min(minX, el.x);
                minY = Math.min(minY, el.y);
                maxX = Math.max(maxX, el.x + el.width);
                maxY = Math.max(maxY, el.y + el.height);
            });
            const centerX = (minX + maxX) / 2;
            const centerY = (minY + maxY) / 2;

            selected.forEach(el => {
                switch (type) {
                    case 'left': el.x = minX; break;
                    case 'right': el.x = maxX - el.width; break;
                    case 'center': el.x = centerX - el.width / 2; break;
                    case 'top': el.y = minY; break;
                    case 'bottom': el.y = maxY - el.height; break;
                    case 'middle': el.y = centerY - el.height / 2; break;
                }
            });

            State.notify();
            State.pushHistory();
            State.saveToLocalStorage();
        }
    }

    window.App.ContentAction = new ContentAction();
})();
