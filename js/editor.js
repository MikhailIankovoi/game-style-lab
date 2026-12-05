import { styles, palettes, lights, defaults, normalize, styleName } from './data.js';
import { getProjects, saveProject } from './storage.js';
import { drawScene } from './scene.js';
import { createElement, fillSelect } from './common.js';

function initEditor() {
    const params = new URLSearchParams(location.search);
    const project = getProjects().find(p => p.id === params.get('project'));
    let activeId = project?.id;
    const form = document.querySelector('#editor-form');
    const name = document.querySelector('#project-name');
    const status = document.querySelector('#status');
    const canvas = document.querySelector('#editor-scene');
    const style = form.elements.style;
    const palette = form.elements.palette;
    const lighting = form.elements.lighting;
    const fog = form.elements.fog;
    const hero = form.elements.hero;
    fillSelect(style, styles.map(s => [s.id, s.name]));
    fillSelect(palette, Object.entries(palettes).map(([id, p]) => [id, p.name]));
    fillSelect(lighting, Object.entries(lights));

    function readSettings() {
        return normalize({
            style: style.value,
            palette: palette.value,
            lighting: lighting.value,
            fog: fog.checked,
            hero: hero.checked
        });
    }

    function applySettings(s) {
        style.value = s.style;
        palette.value = s.palette;
        lighting.value = s.lighting;
        fog.checked = s.fog;
        hero.checked = s.hero;
        render();
    }

    function render() {
        const s = readSettings();
        drawScene(canvas, s);
        document.querySelector('#preview-style').textContent = styleName(s.style);
        document.querySelector('#preview-light').textContent = lights[s.lighting];
        document.querySelector('#preview-palette').textContent = palettes[s.palette].name;
        const swatches = document.querySelector('#swatches');
        swatches.replaceChildren(...palettes[s.palette].colors.map(c => {
            const span = createElement('span');
            span.style.backgroundColor = c;
            span.title = c;
            return span;
        }));
    }
    name.value = project?.name || '';
    applySettings(project?.settings || normalize({ style: params.get('style') }));
    if (params.has('project') && !project) {
        status.textContent = 'Проект не найден. Открыта новая сцена.';
    }
    form.addEventListener('change', () => {
        render();
        status.textContent = '';
    });
    document.querySelector('#reset').addEventListener('click', () => {
        applySettings(defaults);
        status.textContent = 'Настройки сброшены.';
    });
    function saveCurrentProject(asCopy) {
        if (!name.value.trim()) {
            name.setCustomValidity('Введите название проекта.');
            name.reportValidity();
            return;
        }

        try {
            const saved = saveProject(name.value, readSettings(), asCopy ? undefined : activeId);
            activeId = saved.id;
            status.textContent = asCopy
                ? `Копия «${saved.name}» сохранена.`
                : `Проект «${saved.name}» сохранён.`;
        } catch {
            status.textContent = 'Не удалось сохранить проект. Проверьте доступ к хранилищу браузера.';
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        saveCurrentProject(false);
    });

    name.addEventListener('input', () => name.setCustomValidity(''));
    document.querySelector('#save-copy').addEventListener('click', () => {
        saveCurrentProject(true);
    });
}

initEditor();
