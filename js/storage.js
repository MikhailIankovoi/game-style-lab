import { normalize } from './data.js';
const storageKey = 'game-style-lab-projects';

export function getProjects() {
    let raw;
    try {
        raw = localStorage.getItem(storageKey);
    } catch {
        throw new Error('Не удалось прочитать проекты. Разрешите доступ к хранилищу браузера и повторите попытку.');
    }

    let list;
    try {
        list = JSON.parse(raw ?? '[]');
    } catch {
        throw new Error('Данные проектов повреждены. Сохранение и удаление отменены, исходные данные оставлены без изменений.');
    }
    if (!Array.isArray(list) || list.some(project => !project ||
        typeof project.id !== 'string' || typeof project.name !== 'string' ||
        !project.settings || typeof project.settings !== 'object' || Array.isArray(project.settings))) {
        throw new Error('Неверный формат проектов. Сохранение и удаление отменены, исходные данные оставлены без изменений.');
    }

    return list.map(project => ({ ...project, settings: normalize(project.settings) }));
}

function writeProjects(list) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {
        throw new Error('Не удалось записать проекты. Проверьте доступ к хранилищу браузера и свободное место.');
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
    writeProjects(list);
    return project;
}

export function deleteProject(id) {
    writeProjects(getProjects().filter(p => p.id !== id));
}

function createProjectId() {
    if (typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
