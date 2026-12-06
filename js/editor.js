import { environments, palettes, lights, defaults, normalize, styleName } from './data.js';
import { getProjects, saveProject } from './storage.js';
import { drawScene } from './scene.js';
import { createElement } from './common.js';
import { initSceneControls } from './color-controls.js';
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
    const controls = initSceneControls(form, 'editor', settingsChanged);
    const readSettings = controls.read;

    function applySettings(settings) {
        controls.apply(settings);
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
    function updateTitle() {
        document.querySelector('#scene-title').textContent = name.value.trim() || 'Новая сцена';
    }
    name.addEventListener('input', updateTitle);
    name.value = project?.name || '';
    updateTitle();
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
