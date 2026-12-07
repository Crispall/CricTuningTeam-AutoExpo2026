// Admin System for A.S.D. Cric Tuning Team Website
// Password: cric2026 (known only to two authorized persons)

// Initialize data state
const PASSWORD_HASH = '13cb54a5dbcbcb1fc6ed09d505af7195c93dfc90c5f4f382ef81bad04167127c';
let isLoggedIn = false;
let editDraft = null;

// Initial page data structure
const initialData = {
    societa: { nome: 'A.S.D. Cric Tuning Team', anno: 2026, citta: 'Italia' },
    eventi: [],
    foto: [],
    sponsor: [],
    contatti: { email: 'info@crictuningteam.it', telefono: '', instagram: '', sede: 'Italia' },
    layout: []
};

// Check if user is already logged in (from localStorage token)
const savedToken = localStorage.getItem('admin_token');
if (savedToken) {
    // Token validation would happen on next login
}

// Admin login function
function doLogin() {
    const pass = document.getElementById('admin-pass').value;
    const error = document.getElementById('admin-error');
    
    if (!window.crypto || !crypto.subtle) {
        error.textContent = 'Questo browser richiede una connessione sicura (https) per l\'accesso.';
        error.hidden = false;
        return;
    }
    
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(pass))
        .then(function(bytes) {
            const hash = Array.from(new Uint8(bytes))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
            
            if (hash === PASSWORD_HASH) {
                error.hidden = true;
                loginSuccess();
            } else {
                error.hidden = false;
                error.textContent = 'Password non corretta.';
                document.getElementById('admin-pass').select();
            }
        })
        .catch(function() {
            error.hidden = false;
            error.textContent = 'Errore di sicurezza.';
            document.getElementById('admin-pass').select();
        });
}

function loginSuccess() {
    isLoggedIn = true;
    document.getElementById('admin-login').hidden = true;
    document.getElementById('admin-panel').hidden = false;
    editDraft = structuredClone(initialData);
    renderEditor();
}

// Admin logout function
function logout() {
    isLoggedIn = false;
    document.getElementById('admin-login').hidden = false;
    document.getElementById('admin-panel').hidden = true;
    editDraft = null;
    renderEditor();
}

// Toggle admin panel visibility
function toggleAdmin() {
    if (isLoggedIn) {
        logout();
    } else {
        document.getElementById('admin-login').hidden = false;
        document.getElementById('admin-panel').hidden = true;
    }
}

// Render all editors
function renderEditor() {
    if (editDraft) {
        renderEventEditor();
        renderPhotoEditor();
        renderSponsorEditor();
        renderLayoutEditor();
    }
}

// Event editor
function renderEventEditor() {
    const wrap = $('#edit-events');
    if (!editDraft.eventi || editDraft.eventi.length === 0) {
        wrap.innerHTML = '<p class="admin-help">Nessun evento.</p>';
        return;
    }
    wrap.innerHTML = editDraft.eventi.map((e, i) => `
        <div class="admin-row" data-kind="eventi" data-index="${i}">
            <div class="admin-row-head">
                <span>Evento ${i + 1}</span>
                <button class="del" type="button" data-del="${i}">Rimuovi</button>
            </div>
            <div class="grid2">
                <input data-field="data" type="text" placeholder="Data (AAAA-MM-GG)" value="${e.data}">
            </div>
            <input data-field="titolo" type="text" value="${e.titolo}">
            <div class="grid2">
                <input data-field="luogo" type="text" value="${e.luogo}">
                <input data-field="tag" type="text" value="${e.tag}">
            </div>
            <input data-field="descrizione" type="text" value="${e.descrizione}">
        </div>`).join('') || '<p class="admin-help">Nessun evento.</p>';
    bindEditor('eventi');
}

// Photo editor
function renderPhotoEditor() {
    const wrap = $('#edit-photos');
    if (!editDraft.foto || editDraft.foto.length === 0) {
        wrap.innerHTML = '<p class="admin-help">Nessuna foto.</p>';
        return;
    }
    wrap.innerHTML = editDraft.foto.map((f, i) => `
        <div class="admin-row" data-kind="foto" data-index="${i}">
            <div class="admin-row-head">
                <span>Foto ${i + 1}</span>
                <button class="del" type="button" data-del="${i}">Rimuovi</button>
            </div>
            <input data-field="src" type="text" value="${f.src}">
            <input data-field="titolo" type="text" value="${f.titolo}">
            <input data-field="didascalia" type="text" value="${f.didascalia}">
        </div>`).join('') || '<p class="admin-help">Nessuna foto.</p>';
    bindEditor('foto');
}

// Sponsor editor
function renderSponsorEditor() {
    const wrap = $('#edit-sponsors');
    if (!editDraft.sponsor || editDraft.sponsor.length === 0) {
        wrap.innerHTML = '<p class="admin-help">Nessuno sponsor.</p>';
        return;
    }
    wrap.innerHTML = editDraft.sponsor.map((s, i) => `
        <div class="admin-row" data-kind="sponsor" data-index="${i}">
            <div class="admin-row-head">
                <span>Sponsor ${i + 1}</span>
                <button class="del" type="button" data-del="${i}">Rimuovi</button>
            </div>
            <input data-field="nome" type="text" value="${s.nome}">
            <input data-field="url" type="text" value="${s.url}">
        </div>`).join('') || '<p class="admin-help">Nessuno sponsor.</p>';
    bindEditor('sponsor');
}

// Layout editor
function renderLayoutEditor() {
    const wrap = $('#edit-layout');
    if (!editDraft.layout) {
        wrap.innerHTML = '<p class="admin-help">Nessun elemento layout.</p>';
        return;
    }
    wrap.innerHTML = editDraft.layout.map((el, i) => `
        <div class="admin-row" data-kind="layout" data-index="${i}">
            <div class="admin-row-head">
                <span>Elemento ${i + 1}</span>
                <button class="del" type="button" data-del="${i}">Rimuovi</button>
            </div>
            <select data-field="tipo" onchange="updateType(${i}, this.value)">
                <option value="button">Pulsante</option>
                <option value="text">Testo</option>
                <option value="link">Collegamento</option>
                <option value="section">Sezione</option>
            </select>
            <input data-field="etichetta" type="text" value="${el.etichetta}">
            <input data-field="link" type="text" value="${el.link}">
        </div>`).join('') || '<p class="admin-help">Nessun elemento layout.</p>';
    bindEditor('layout');
}

// Bind input events for editors
function bindEditor(kind) {
    const wrap = $('#edit-' + (kind === 'eventi' ? 'events' : kind === 'foto' ? 'photos' : 'sponsors'));
    
    // Bind input changes
    wrap.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', function() {
            const row = input.closest('[data-kind]');
            const index = Number(row.dataset.index);
            editDraft[kind][index][input.dataset.field] = input.value;
        });
    });
    
    // Bind delete buttons
    wrap.querySelectorAll('[data-del]').forEach(btn => {
        btn.addEventListener('click', function() {
            editDraft[kind].splice(Number(btn.dataset.del), 1);
            renderEditor();
        });
    });
}

// Update type for layout elements
function updateType(index, type) {
    if (editDraft && editDraft.layout && editDraft.layout[index]) {
        editDraft.layout[index].tipo = type;
    }
}

// Helper: $(id) and $$(selector) utilities
function $(sel, root = document) {
    return root.querySelector(sel);
}

function $$(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
}

// Initialize admin on page load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize: show login, hide panel
    document.getElementById('admin-login').hidden = false;
    document.getElementById('admin-panel').hidden = true;
    
    // Close button
    $('#close-admin').addEventListener('click', function() {
        $('#admin').close();
    });
    
    // Initialize: show login, hide panel
    $('#admin-login').hidden = false;
    $('#admin-panel').hidden = true;
    
    // Login button
    $('#do-login').addEventListener('click', doLogin);
    
    // Password Enter key
    document.getElementById('admin-pass').addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            doLogin();
        }
    });
    
    // Close on backdrop click
    $('#admin').addEventListener('click', function(e) {
        if (e.target.id === 'admin') {
            logout();
        }
    });
});