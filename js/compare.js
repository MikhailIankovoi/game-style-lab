import { styles, environments, palettes, lights, defaults } from './data.js';
import { getProjects } from './storage.js';
import { drawScene } from './scene.js';
import { fillSelect } from './common.js';
import { initColorControls } from './color-controls.js';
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
        const style = panel.querySelector('.style-select');
        const environment = panel.querySelector('.environment-select');
        const palette = panel.querySelector('.palette-select');
        const lighting = panel.querySelector('.light-select');
        const fog = panel.querySelector('.fog');
        const hero = panel.querySelector('.hero-toggle');
        const exportStatus = panel.querySelector('.export-status');
        bindExportButton(panel.querySelector('.download-scene'), exportStatus, () => {
            const selected = projects.find(p => p.id === projectSelect.value);
            const name = `${selected?.name || 'game-style-lab'}-${index === 0 ? 'a' : 'b'}`;
            return downloadScene(panel.querySelector('canvas'), name);
        }, 'Скачивание PNG начато.');
        fillSelect(projectSelect, [['', 'Свои настройки'], ...projects.map(p => [p.id, p.name])]);
        fillSelect(style, styles.map(s => [s.id, s.name]));
        fillSelect(environment, Object.entries(environments));
        fillSelect(palette, Object.entries(palettes).map(([id, p]) => [id, p.name]));
        fillSelect(lighting, Object.entries(lights));
        const colorControls = initColorControls(panel.querySelector('.scene-color-controls'), palette, `compare-${index}`, settingsChanged);

        function render() {
            exportStatus.textContent = '';
            drawScene(panel.querySelector('canvas'), {
                style: style.value,
                environment: environment.value,
                palette: palette.value,
                lighting: lighting.value,
                fog: fog.checked,
                hero: hero.checked,
                ...colorControls.read()
            });
        }

        function apply(s) {
            style.value = s.style;
            environment.value = s.environment;
            palette.value = s.palette;
            lighting.value = s.lighting;
            fog.checked = s.fog;
            hero.checked = s.hero;
            colorControls.apply(s);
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
        for (const input of [style, environment, lighting, fog, hero]) {
            input.addEventListener('change', settingsChanged);
        }
    }
}

initCompare();
