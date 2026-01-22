window.App.Utils = {
    convertToHex: function (color) {
        if (!color) return '#000000';
        if (color.startsWith('#')) return color;
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = color;
        return ctx.fillStyle;
    },

    generateId: function (prefix = 'el') {
        return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    },

    downloadFile: function (content, fileName, contentType) {
        const a = document.createElement('a');
        const file = new Blob([content], { type: contentType });
        a.href = URL.createObjectURL(file);
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(a.href);
    }
};
