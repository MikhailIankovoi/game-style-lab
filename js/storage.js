import { normalize } from './data.js';
const storageKey = 'game-style-lab-projects';

export function getProjects() {
    try {
        const list = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (!Array.isArray(list)) {
            return [];
        }

        return list
            .filter(project => project && typeof project.id === 'string' && typeof project.name === 'string' && project.settings)
            .map(project => ({ ...project, settings: normalize(project.settings) }));
    } catch {
        return [];
    }
}

export function saveProject(name, settings, id) {
    const list = getProjects();
    const existing = list.find(p => p.id === id);
    const project = {
        id: existing ? existing.id : createProjectId(),
        name: name.trim(),
        settings: normalize(settings),
        updated: new Date().toISOString()
    };
    if (existing) {
        list[list.indexOf(existing)] = project;
    } else {
        list.unshift(project);
    }
    localStorage.setItem(storageKey, JSON.stringify(list));
    return project;
}

export function deleteProject(id) {
    localStorage.setItem(storageKey, JSON.stringify(getProjects().filter(p => p.id !== id)));
}

function createProjectId() {
    if (typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
