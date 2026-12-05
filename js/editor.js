import { styles, environments, palettes, lights, defaults, normalize, styleName } from './data.js';
import { getProjects, saveProject } from './storage.js';
import { drawScene } from './scene.js';
import { createElement, fillSelect } from './common.js';
import { initColorControls } from './color-controls.js';
import { downloadScene, downloadPalette, copyHexCodes, bindExportButton } from './export.js';

function initEditor() {
    const params = new URLSearchParams(location.search);
    const form = document.querySelector('#editor-form');
    const name = document.querySelector('#project-name');
    const status = document.querySelector('#status');
    let project;
    let storageError = '';
    try {
        project = getProjects().find(p => p.id === params.get('project'));
    } catch (error) {
        storageError = error.message;
    }
    let activeId = project?.id;
    const canvas = document.querySelector('#editor-scene');
    const exportStatus = document.querySelector('#export-status');
    bindExportButton(document.querySelector('#download-scene'), exportStatus,
        () => downloadScene(canvas, name.value), 'Скачивание PNG начато.');
    bindExportButton(document.querySelector('#download-palette'), exportStatus,
        () => downloadPalette(readSettings().colors, name.value), 'Скачивание палитры TXT начато.');
    bindExportButton(document.querySelector('#copy-hex'), exportStatus,
        () => copyHexCodes(readSettings().colors), 'HEX-коды пяти цветов скопированы.');
    const style = form.elements.style;
    const environment = form.elements.environment;
    const palette = form.elements.palette;
    const lighting = form.elements.lighting;
    const fog = form.elements.fog;
    const hero = form.elements.hero;
    fillSelect(style, styles.map(s => [s.id, s.name]));
    fillSelect(environment, Object.entries(environments));
    fillSelect(palette, Object.entries(palettes).map(([id, p]) => [id, p.name]));
    fillSelect(lighting, Object.entries(lights));
    const colorControls = initColorControls(form.querySelector('.scene-color-controls'), palette, 'editor', settingsChanged);

    function readSettings() {
        return normalize({
            style: style.value,
            environment: environment.value,
            palette: palette.value,
            lighting: lighting.value,
            fog: fog.checked,
            hero: hero.checked,
            ...colorControls.read()
        });
    }

    function applySettings(s) {
        style.value = s.style;
        environment.value = s.environment;
        palette.value = s.palette;
        lighting.value = s.lighting;
        fog.checked = s.fog;
        hero.checked = s.hero;
        colorControls.apply(s);
        render();
    }

    function render() {
        exportStatus.textContent = '';
        const s = readSettings();
        drawScene(canvas, s);
        document.querySelector('#preview-style').textContent = styleName(s.style);
        document.querySelector('#preview-environment').textContent = environments[s.environment];
        document.querySelector('#preview-light').textContent = lights[s.lighting];
        document.querySelector('#preview-palette').textContent = palettes[s.palette].name;
        const swatches = document.querySelector('#swatches');
        swatches.replaceChildren(...s.colors.map(c => {
            const span = createElement('span');
            span.style.backgroundColor = c;
            span.title = c;
            return span;
        }));
    }
    name.value = project?.name || '';
    applySettings(project?.settings || normalize({ style: params.get('style') }));
    if (storageError) {
        status.textContent = storageError;
    } else if (params.has('project') && !project) {
        status.textContent = 'Проект не найден. Открыта новая сцена.';
    }
    function currentState() {
        return JSON.stringify({ name: name.value, settings: readSettings() });
    }
    let savedState = currentState();
    window.addEventListener('beforeunload', event => {
        if (currentState() !== savedState) {
            event.preventDefault();
            event.returnValue = '';
        }
    });
    function settingsChanged() {
        render();
        status.textContent = '';
    }
    for (const input of [style, environment, lighting, fog, hero]) {
        input.addEventListener('change', settingsChanged);
    }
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
            const url = new URL(location.href);
            url.searchParams.set('project', activeId);
            url.searchParams.delete('style');
            history.replaceState(null, '', url);
            savedState = currentState();
            status.textContent = asCopy
                ? `Копия «${saved.name}» сохранена.`
                : `Проект «${saved.name}» сохранён.`;
        } catch (error) {
            status.textContent = error.message;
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
