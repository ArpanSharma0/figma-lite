(function () {
    const State = window.App.State;
    const Utils = window.App.Utils;

    class PanelsUI {
        constructor() {
            this.layersList = document.getElementById('layers-list');
            this.propControls = document.getElementById('prop-controls');
            this.noSelectionMsg = document.querySelector('.no-selection');

            this.inputs = {
                x: document.getElementById('prop-x'),
                y: document.getElementById('prop-y'),
                width: document.getElementById('prop-width'),
                height: document.getElementById('prop-height'),
                rotation: document.getElementById('prop-rotation'),
                bgColor: document.getElementById('prop-bg-color'),

                groupTextProp: document.getElementById('group-text-props'),
                text: document.getElementById('prop-text'),
                color: document.getElementById('prop-color'),
                fontSize: document.getElementById('prop-font-size'),

                radius: document.getElementById('prop-radius'),
                opacity: document.getElementById('prop-opacity'),
                strokeColor: document.getElementById('prop-stroke-color'),
                strokeWidth: document.getElementById('prop-stroke-width'),
            };
        }

        update(appState) {
            this.renderLayers(appState);
            this.updateProperties(appState);
        }

        renderLayers({ elements, selectedIds }) {
            this.layersList.innerHTML = '';
            [...elements].reverse().forEach(el => {
                const item = document.createElement('div');
                item.className = 'layer-item';
                if (selectedIds.includes(el.id)) item.classList.add('selected');

                let icon = '⬜';
                if (el.type === 'text') icon = 'Tt';
                if (el.type === 'image') icon = '🖼️';

                let label = el.type === 'rect' ? 'Rectangle' : (el.type === 'image' ? 'Image' : el.text);
                if (label.length > 15) label = label.substring(0, 15) + '...';

                item.innerHTML = `<span class="layer-icon">${icon}</span> <span>${label}</span>`;
                item.onclick = (e) => {
                    const multi = e.shiftKey;
                    if (multi) State.addToSelection(el.id);
                    else State.setSelection([el.id]);
                    e.stopPropagation();
                };

                this.layersList.appendChild(item);
            });
        }

        updateProperties({ elements, selectedIds }) {
            if (selectedIds.length === 0) {
                this.propControls.classList.add('hidden');
                this.noSelectionMsg.classList.remove('hidden');
                return;
            }

            const el = elements.find(e => e.id === selectedIds[0]);
            if (!el) return;

            this.propControls.classList.remove('hidden');
            this.noSelectionMsg.classList.add('hidden');

            const i = this.inputs;
            i.x.value = el.x;
            i.y.value = el.y;
            i.width.value = el.width;
            i.height.value = el.height;
            i.rotation.value = el.rotation;
            i.radius.value = el.styles.borderRadius || 0;
            i.opacity.value = el.styles.opacity;
            i.bgColor.value = Utils.convertToHex(el.styles.backgroundColor);
            i.strokeColor.value = Utils.convertToHex(el.styles.strokeColor);
            i.strokeWidth.value = el.styles.strokeWidth;

            if (el.type === 'text') {
                i.groupTextProp.classList.remove('hidden');
                i.text.value = el.text;
                i.color.value = Utils.convertToHex(el.styles.color);
                i.fontSize.value = el.styles.fontSize;
            } else {
                i.groupTextProp.classList.add('hidden');
            }
        }
    }

    window.App.PanelsUI = new PanelsUI();
})();
