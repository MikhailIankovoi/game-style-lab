import { defaults, normalize, palettes, paletteColorNames, styles, environments, lights } from './data.js';
import { createElement, fillSelect } from './common.js';

// Одинаковые элементы управления для конструктора и каждой панели сравнения.
function initColorControls(container, paletteSelect, prefix, onChange) {
    function addSection(title) {
        const details = createElement('details', 'color-section');
        details.append(createElement('summary', '', title));
        const body = createElement('div', 'color-section-body');
        details.append(body);
        container.append(details);
        return body;
    }

    function addResetButton(parent, text, action) {
        const button = createElement('button', 'button', text);
        button.type = 'button';
        button.addEventListener('click', action);
        parent.append(button);
    }

    const paletteBody = addSection('Индивидуальная палитра');
    paletteBody.append(createElement('p', 'help', 'Цвета используются в нескольких объектах. Небо зависит от освещения.'));
    const colors = paletteColorNames.map((name, index) => {
        const row = createElement('div', 'color-row');
        const input = createElement('input');
        input.type = 'color';
        input.id = `${prefix}-color-${index}`;
        const label = createElement('label', '', name);
        label.htmlFor = input.id;
        const code = createElement('output', 'color-hex');
        code.htmlFor = input.id;
        input.addEventListener('input', () => {
            code.textContent = input.value.toUpperCase();
            onChange();
        });
        row.append(label, input, code);
        paletteBody.append(row);
        return { input, code };
    });

    function applyColors(values) {
        colors.forEach(({ input, code }, index) => {
            input.value = values[index];
            code.textContent = input.value.toUpperCase();
        });
    }

    function resetColors() {
        applyColors(palettes[paletteSelect.value].colors);
        onChange();
    }
    addResetButton(paletteBody, 'Восстановить цвета палитры', resetColors);
    paletteSelect.addEventListener('change', resetColors);

    const correctionBody = addSection('Цветокоррекция');
    const adjustments = [
        ['saturation', 'Насыщенность', 0, 200],
        ['contrast', 'Контрастность', 50, 150],
        ['brightness', 'Яркость', 50, 150]
    ].map(([key, name, min, max]) => {
        const row = createElement('div', 'adjustment-row');
        const input = createElement('input');
        input.type = 'range';
        input.id = `${prefix}-${key}`;
        input.min = min;
        input.max = max;
        input.step = 1;
        const label = createElement('label', '', name);
        label.htmlFor = input.id;
        const output = createElement('output');
        output.htmlFor = input.id;
        input.addEventListener('input', () => {
            output.textContent = `${input.value}%`;
            onChange();
        });
        row.append(label, output, input);
        correctionBody.append(row);
        return { key, input, output };
    });

    function applyAdjustments(settings) {
        for (const { key, input, output } of adjustments) {
            input.value = settings[key];
            output.textContent = `${input.value}%`;
        }
    }
    addResetButton(correctionBody, 'Сбросить цветокоррекцию', () => {
        applyAdjustments(defaults);
        onChange();
    });

    return {
        read() {
            const settings = { colors: colors.map(({ input }) => input.value) };
            for (const { key, input } of adjustments) settings[key] = Number(input.value);
            return settings;
        },
        apply(settings) {
            const normalized = normalize(settings);
            applyColors(normalized.colors);
            applyAdjustments(normalized);
        }
    };
}

// Поля конструктора и каждой сцены сравнения имеют одинаковые имена.
export function initSceneControls(container, prefix, onChange) {
    const fields = {};
    for (const name of ['style', 'environment', 'palette', 'lighting', 'fog', 'hero']) {
        fields[name] = container.querySelector('[name="' + name + '"]');
    }
    fillSelect(fields.style, styles.map(style => [style.id, style.name]));
    fillSelect(fields.environment, Object.entries(environments));
    fillSelect(fields.palette, Object.entries(palettes).map(([id, palette]) => [id, palette.name]));
    fillSelect(fields.lighting, Object.entries(lights));
    const colors = initColorControls(container.querySelector('.scene-color-controls'), fields.palette, prefix, onChange);
    for (const name of ['style', 'environment', 'lighting', 'fog', 'hero']) {
        fields[name].addEventListener('change', onChange);
    }
    return {
        read() {
            const settings = colors.read();
            for (const name in fields) {
                const input = fields[name];
                settings[name] = input.type === 'checkbox' ? input.checked : input.value;
            }
            return normalize(settings);
        },
        apply(settings) {
            settings = normalize(settings);
            for (const name in fields) {
                const input = fields[name];
                if (input.type === 'checkbox') input.checked = settings[name];
                else input.value = settings[name];
            }
            colors.apply(settings);
        }
    };
}
