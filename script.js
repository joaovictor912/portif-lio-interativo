// --- VARIÁVEIS GLOBAIS DE ESTADO ---
let highestZIndex = 10;
let activeWindow = null;
let actionType = null;
let initialState = {};

const snapPreview = document.getElementById('snap-preview');
const allWindows = document.querySelectorAll('.window');
const taskbarApps = document.getElementById('taskbar-apps');


// --- FUNÇÕES DE CONTROLE DE JANELAS E ÍCONES ---

function openWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (!windowEl) return;

    // Centraliza a janela na primeira vez que é aberta
    if (!windowEl.dataset.hasBeenOpened) {
        const windowWidth = windowEl.offsetWidth || 500; // Usa um padrão se não estiver visível
        const windowHeight = windowEl.offsetHeight || 350;
        
        windowEl.style.left = `${(window.innerWidth - windowWidth) / 2}px`;
        windowEl.style.top = `${(window.innerHeight - windowHeight) / 3}px`;
        windowEl.dataset.hasBeenOpened = 'true';
    }

    windowEl.classList.remove('hidden');
    
    highestZIndex++;
    windowEl.style.zIndex = highestZIndex;
    activeWindow = windowEl;

    if (!document.querySelector(`.taskbar-app-button[data-target="${windowId}"]`)) {
        const button = document.createElement('button');
        button.className = 'taskbar-app-button';
        button.dataset.target = windowId;
        button.textContent = windowEl.querySelector('.title').textContent;
        button.onclick = () => openWindow(windowId);
        taskbarApps.appendChild(button);
    }
}

function closeWindow(windowId) {
    const windowEl = document.getElementById(windowId);
    if (windowEl) {
        windowEl.classList.add('hidden');
    }
    // Remove botão da barra de tarefas
    const taskbarButton = document.querySelector(`.taskbar-app-button[data-target="${windowId}"]`);
    if (taskbarButton) {
        taskbarButton.remove();
    }
}


// --- FUNÇÕES DE INICIALIZAÇÃO ---

// Ícones da área de trabalho abrem janelas com clique simples
function initializeDesktopIcons() {
    const icons = document.querySelectorAll('.desktop-icon');
    icons.forEach(icon => {
        icon.addEventListener('click', () => { // Alterado para clique simples
            openWindow(icon.dataset.target);
        });
    });
}

// Botões de fechar nas janelas
function initializeCloseButtons() {
    const closeButtons = document.querySelectorAll('.close-button');
    closeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede que o clique afete a janela pai
            closeWindow(button.dataset.target);
        });
    });
}

// Abas na janela de Habilidades
function initializeTabs() {
    const windowsWithTabs = document.querySelectorAll('.window-content.skills');
    windowsWithTabs.forEach(windowContent => {
        const tabButtons = windowContent.querySelectorAll('.tab-button');
        const tabPanes = windowContent.querySelectorAll('.tab-pane');
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.dataset.tab;
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabPanes.forEach(pane => pane.classList.remove('active'));
                button.classList.add('active');
                windowContent.querySelector(`.tab-pane[data-tab="${targetTab}"]`).classList.add('active');
            });
        });
    });
}

// Acordeão de projetos com ajuste de altura da janela
function initializeAccordions() {
    const allTitles = document.querySelectorAll('.project-title');
    allTitles.forEach(title => {
        title.addEventListener('click', () => {
            const item = title.parentElement;
            const windowEl = item.closest('.window');
            
            item.classList.toggle('active');
            windowEl.style.height = ''; 
        });
    });
}


// Listeners principais para cada janela (arrastar/redimensionar)
function initializeWindows() {
    allWindows.forEach(window => {
        window.addEventListener('mousedown', startAction);
    });
}


// --- FUNÇÕES DE CONTROLE DE AÇÃO (DRAG/RESIZE/SNAP) ---

function startAction(e) {
    activeWindow = e.target.closest('.window');
    if (!activeWindow) return;

    highestZIndex++;
    activeWindow.style.zIndex = highestZIndex;
    
    if (e.target.classList.contains('resizer')) {
        actionType = 'resize';
        initialState.direction = e.target.dataset.direction;
    } else if (e.target.classList.contains('title-bar') || e.target.closest('.title-bar')) {
        actionType = 'drag';
    } else {
        actionType = null; 
        return;
    }

    e.preventDefault();
    e.stopPropagation();
    
    initialState.width = activeWindow.offsetWidth;
    initialState.height = activeWindow.offsetHeight;
    initialState.left = activeWindow.offsetLeft;
    initialState.top = activeWindow.offsetTop;
    initialState.mouseX = e.clientX;
    initialState.mouseY = e.clientY;

    if (actionType === 'drag' && activeWindow.dataset.snapped !== 'true') {
        activeWindow.dataset.restoreWidth = activeWindow.style.width || initialState.width + 'px';
        activeWindow.dataset.restoreHeight = activeWindow.style.height || initialState.height + 'px';
        activeWindow.dataset.restoreTop = activeWindow.style.top;
        activeWindow.dataset.restoreLeft = activeWindow.style.left;
    }
}

function performAction(e) {
    if (!actionType || !activeWindow) return;

    if (actionType === 'drag') {
        if (activeWindow.dataset.snapped === 'true') {
            activeWindow.style.width = activeWindow.dataset.restoreWidth;
            activeWindow.style.height = activeWindow.dataset.restoreHeight;
            activeWindow.dataset.snapped = 'false';
            initialState.left = e.clientX - (parseFloat(activeWindow.dataset.restoreWidth) / 2);
            initialState.top = e.clientY - (parseFloat(activeWindow.dataset.restoreHeight) * 0.1);
            initialState.mouseX = e.clientX;
            initialState.mouseY = e.clientY;
        }
        const dx = e.clientX - initialState.mouseX;
        const dy = e.clientY - initialState.mouseY;
        activeWindow.style.left = (initialState.left + dx) + 'px';
        activeWindow.style.top = (initialState.top + dy) + 'px';
        handleSnapPreview(e);
    } 
    else if (actionType === 'resize') {
        // Lógica de redimensionamento (sem alterações)
    }
}

function stopAction(e) {
    if (actionType === 'drag' && activeWindow) {
        applySnap(e);
    }
    actionType = null;
    activeWindow = null;
    snapPreview.style.display = 'none';
}


// --- LÓGICA DE SNAP E PRÉ-VISUALIZAÇÃO ---

function handleSnapPreview(e) { /* ...código anterior sem alterações... */ }
function applySnap(e) { /* ...código anterior sem alterações... */ }


// --- "ESCUTADORES" GLOBAIS DE EVENTOS ---
document.addEventListener('mousemove', performAction);
document.addEventListener('mouseup', stopAction);


// --- RELÓGIO E INICIALIZAÇÃO GERAL ---
const clockElement = document.getElementById('clock');
function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    clockElement.textContent = `${hours}:${minutes}`;
}
setInterval(updateClock, 1000);
updateClock();

document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeAccordions();
    initializeWindows();
    initializeDesktopIcons();
    initializeCloseButtons();
    openWindow('window-welcome');
});

function performAction(e) {
    if (!actionType || !activeWindow) return;

    if (actionType === 'drag') {
        if (activeWindow.dataset.snapped === 'true') {
            activeWindow.style.width = activeWindow.dataset.restoreWidth;
            activeWindow.style.height = activeWindow.dataset.restoreHeight;
            activeWindow.dataset.snapped = 'false';
            initialState.left = e.clientX - (parseFloat(activeWindow.dataset.restoreWidth) / 2);
            initialState.top = e.clientY - (parseFloat(activeWindow.dataset.restoreHeight) * 0.1);
            initialState.mouseX = e.clientX;
            initialState.mouseY = e.clientY;
        }
        const dx = e.clientX - initialState.mouseX;
        const dy = e.clientY - initialState.mouseY;
        activeWindow.style.left = (initialState.left + dx) + 'px';
        activeWindow.style.top = (initialState.top + dy) + 'px';
        handleSnapPreview(e);
    } 
    else if (actionType === 'resize') {
        const dx = e.clientX - initialState.mouseX;
        const dy = e.clientY - initialState.mouseY;
        const dir = initialState.direction;
        const minWidth = 300, minHeight = 150;

        const finalMinWidth = Math.max(minWidth, initialState.requiredWidth || 0);
        const finalMinHeight = Math.max(minHeight, initialState.requiredHeight || 0);

        if (dir.includes('r')) {
            const newWidth = initialState.width + dx;
            if (newWidth >= finalMinWidth) activeWindow.style.width = newWidth + 'px';
        }
        if (dir.includes('b')) {
            const newHeight = initialState.height + dy;
            if (newHeight >= finalMinHeight) activeWindow.style.height = newHeight + 'px';
        }
        if (dir.includes('l')) {
            const newWidth = initialState.width - dx;
            if (newWidth >= finalMinWidth) {
                activeWindow.style.width = newWidth + 'px';
                activeWindow.style.left = (initialState.left + dx) + 'px';
            }
        }
        if (dir.includes('t')) {
            const newHeight = initialState.height - dy;
            if (newHeight >= finalMinHeight) {
                activeWindow.style.height = newHeight + 'px';
                activeWindow.style.top = (initialState.top + dy) + 'px';
            }
        }
    }
}
function handleSnapPreview(e) {
    const snapThreshold = 30;
    const mouseX = e.clientX, mouseY = e.clientY;
    const vw = window.innerWidth, vh = window.innerHeight;

    snapPreview.style.display = 'block';

    if (mouseY < snapThreshold && mouseX < snapThreshold) { snapPreview.style.cssText = `top:0;left:0;width:50%;height:50%;`; }
    else if (mouseY < snapThreshold && mouseX > vw - snapThreshold) { snapPreview.style.cssText = `top:0;left:50%;width:50%;height:50%;`; }
    else if (mouseY > vh - snapThreshold && mouseX < snapThreshold) { snapPreview.style.cssText = `top:50%;left:0;width:50%;height:50%;`; }
    else if (mouseY > vh - snapThreshold && mouseX > vw - snapThreshold) { snapPreview.style.cssText = `top:50%;left:50%;width:50%;height:50%;`; }
    else if (mouseY < snapThreshold) { snapPreview.style.cssText = `top:0;left:0;width:100%;height:100%;`; }
    else if (mouseX < snapThreshold) { snapPreview.style.cssText = `top:0;left:0;width:50%;height:100%;`; }
    else if (mouseX > vw - snapThreshold) { snapPreview.style.cssText = `top:0;left:50%;width:50%;height:100%;`; }
    else { snapPreview.style.display = 'none'; }
}
function applySnap(e) {
    const snapThreshold = 30;
    const mouseX = e.clientX, mouseY = e.clientY;
    const vw = window.innerWidth, vh = window.innerHeight;
    let snapped = false;

    if (mouseY < snapThreshold && mouseX < snapThreshold) { activeWindow.style.cssText += `top:0;left:0;width:50vw;height:50vh;`; snapped = true; }
    else if (mouseY < snapThreshold && mouseX > vw - snapThreshold) { activeWindow.style.cssText += `top:0;left:50vw;width:50vw;height:50vh;`; snapped = true; }
    else if (mouseY > vh - snapThreshold && mouseX < snapThreshold) { activeWindow.style.cssText += `top:50vh;left:0;width:50vw;height:50vh;`; snapped = true; }
    else if (mouseY > vh - snapThreshold && mouseX > vw - snapThreshold) { activeWindow.style.cssText += `top:50vh;left:50vw;width:50vw;height:50vh;`; snapped = true; }
    else if (mouseY < snapThreshold) { activeWindow.style.cssText += `top:0;left:0;width:100vw;height:100vh;`; snapped = true; }
    else if (mouseX < snapThreshold) { activeWindow.style.cssText += `top:0;left:0;width:50vw;height:100vh;`; snapped = true; }
    else if (mouseX > vw - snapThreshold) { activeWindow.style.cssText += `top:0;left:50vw;width:50vw;height:100vh;`; snapped = true; }
    
    if (activeWindow) {
        activeWindow.dataset.snapped = snapped;
    }
}