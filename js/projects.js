import { environments, palettes, lights, styleName } from './data.js';
import { getProjects, deleteProject } from './storage.js';
import { drawScene } from './scene.js';
import { createElement, createLink } from './common.js';

function initProjects() {
    const container = document.querySelector('#projects');
    const empty = document.querySelector('#empty');
    const count = document.querySelector('#project-count');
    const status = document.querySelector('#project-status');

    function render() {
        let projects;
        try {
            projects = getProjects();
        } catch (error) {
            status.textContent = error.message;
            return;
        }
        count.textContent = `Сохранено проектов: ${projects.length}`;
        empty.hidden = projects.length !== 0;
        container.replaceChildren();
        for (const p of projects) {
            const card = createElement('article', 'style-card');
            const canvas = createElement('canvas');
            canvas.setAttribute('aria-label', `${environments[p.settings.environment]} — сцена проекта ${p.name}`);
            canvas.setAttribute('role', 'img');
            drawScene(canvas, p.settings);
            const body = createElement('div', 'card-body');
            body.append(
                createElement('span', 'tag', styleName(p.settings.style)),
                createElement('h3', '', p.name),
                createElement('p', '', `${environments[p.settings.environment]} · ${palettes[p.settings.palette].name} · ${lights[p.settings.lighting]}`)
            );
            const date = new Date(p.updated);
            if (!Number.isNaN(date.getTime())) {
                const updated = createElement('time', 'project-date', 'Изменён: ' + date.toLocaleDateString('ru-RU'));
                updated.dateTime = date.toISOString();
                body.append(updated);
            }
            const actions = createElement('div', 'project-actions');
            actions.append(createLink('Открыть', `editor.html?project=${encodeURIComponent(p.id)}`), createLink('Сравнить', `compare.html?project=${encodeURIComponent(p.id)}`));
            const remove = createElement('button', 'button danger', 'Удалить');
            remove.type = 'button';
            remove.addEventListener('click', () => {
                if (!confirm(`Удалить проект «${p.name}»?`)) {
                    return;
                }
                try {
                    deleteProject(p.id);
                    render();
                    status.textContent = 'Проект удалён.';
                } catch (error) {
                    status.textContent = error.message;
                }
            });
            actions.append(remove);
            body.append(actions);
            card.append(canvas, body);
            container.append(card);
        }
    }
    render();
}

initProjects();
