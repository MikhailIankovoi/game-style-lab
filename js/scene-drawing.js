export function mix(color, other, amount) {
    return '#' + [1, 3, 5].map(offset => {
        const a = parseInt(color.slice(offset, offset + 2), 16);
        const b = parseInt(other.slice(offset, offset + 2), 16);
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0');
    }).join('');
}

export function polygon(ctx, points, color, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }
}

export function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

export function line(ctx, points, color, width = 2) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
}

export function rect(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

export function pixelRect(ctx, x, y, width, height, color) {
    rect(ctx, Math.round(x / 3) * 3, Math.round(y / 3) * 3,
        Math.max(3, Math.round(width / 3) * 3), Math.max(3, Math.round(height / 3) * 3), color);
}

// Ступеньки и привязка к сетке исключают сглаженные диагонали в Pixel Art.
export function stepped(points) {
    const result = [];
    for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i];
        const [nextX, nextY] = points[(i + 1) % points.length];
        const steps = Math.max(1, Math.ceil(Math.abs(nextX - x) / 9));
        for (let j = 0; j < steps; j++) {
            const px = Math.round((x + (nextX - x) * j / steps) / 3) * 3;
            const py = Math.round((y + (nextY - y) * j / steps) / 3) * 3;
            const nx = Math.round((x + (nextX - x) * (j + 1) / steps) / 3) * 3;
            result.push([px, py], [nx, py]);
        }
    }
    return result;
}

export function pixelDisc(ctx, x, y, radius, color) {
    for (let dy = -radius; dy < radius; dy += 3) {
        const half = Math.sqrt(Math.max(0, radius * radius - dy * dy));
        pixelRect(ctx, x - half, y + dy, half * 2, 3, color);
    }
}

// Скругление углов для мультяшных гор, уступов и небольших объектов.
export function roundedPolygon(ctx, points, color, stroke, radius = 9) {
    ctx.beginPath();
    points.forEach(([x, y], i) => {
        const previous = points[(i + points.length - 1) % points.length];
        const next = points[(i + 1) % points.length];
        const before = Math.min(.4, radius / Math.hypot(previous[0] - x, previous[1] - y));
        const after = Math.min(.4, radius / Math.hypot(next[0] - x, next[1] - y));
        const entry = [x + (previous[0] - x) * before, y + (previous[1] - y) * before];
        if (i === 0) ctx.moveTo(...entry);
        else ctx.lineTo(...entry);
        ctx.quadraticCurveTo(x, y, x + (next[0] - x) * after, y + (next[1] - y) * after);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}


// Один выбор формы для новых окружений; цвет и геометрия задаются их функциями.
export function drawShape(ctx, style, points, color, stroke, radius = 9) {
    if (style === 'pixel') polygon(ctx, stepped(points), color);
    else if (style === 'cartoon') roundedPolygon(ctx, points, color, stroke, radius);
    else polygon(ctx, points, color);
}
