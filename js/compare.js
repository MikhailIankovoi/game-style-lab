import { defaults } from './data.js';
import { getProjects } from './storage.js';
import { drawScene } from './scene.js';
import { fillSelect } from './common.js';
import { initSceneControls } from './color-controls.js';
import { downloadScene, bindExportButton } from './export.js';

function initCompare() {
    let projects = [];
    try {
        projects = getProjects();
    } catch (error) {
        alert(error.message);
    }
    const params = new URLSearchParams(location.search);
    for (const [index, panel] of [...document.querySelectorAll('.compare-panel')].entries()) {
        const projectSelect = panel.querySelector('.project-select');
        const exportStatus = panel.querySelector('.export-status');
        bindExportButton(panel.querySelector('.download-scene'), exportStatus, () => {
            const selected = projects.find(p => p.id === projectSelect.value);
            const name = `${selected?.name || 'game-style-lab'}-${index === 0 ? 'a' : 'b'}`;
            return downloadScene(panel.querySelector('canvas'), name);
        }, 'Скачивание PNG начато.');
        fillSelect(projectSelect, [['', 'Свои настройки'], ...projects.map(p => [p.id, p.name])]);
        const controls = initSceneControls(panel, 'compare-' + index, settingsChanged);

        function render() {
            exportStatus.textContent = '';
            drawScene(panel.querySelector('canvas'), controls.read());
        }

        function apply(settings) {
            controls.apply(settings);
            render();
        }
        const initial = index === 0 ? projects.find(p => p.id === params.get('project')) : undefined;
        apply(initial?.settings || { ...defaults, style: index === 0 ? 'pixel' : 'cartoon' });
        if (initial) {
            projectSelect.value = initial.id;
        }
        projectSelect.addEventListener('change', () => {
            const p = projects.find(p => p.id === projectSelect.value);
            if (p) {
                apply(p.settings);
            }
        });
        function settingsChanged() {
            projectSelect.value = '';
            render();
        }
    }
}

initCompare();
