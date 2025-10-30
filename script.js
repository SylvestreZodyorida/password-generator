// Éléments DOM
const passwordText = document.getElementById('passwordText');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const lengthRange = document.getElementById('lengthRange');
const lengthValue = document.getElementById('lengthValue');
const uppercaseCheck = document.getElementById('uppercase');
const lowercaseCheck = document.getElementById('lowercase');
const numbersCheck = document.getElementById('numbers');
const symbolsCheck = document.getElementById('symbols');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const historyList = document.getElementById('historyList');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Caractères disponibles
const chars = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// Historique
let history = JSON.parse(localStorage.getItem('passwordHistory')) || [];

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    updateLengthValue();
    loadHistory();
    generatePassword();
});

// Mise à jour de la valeur de longueur
lengthRange.addEventListener('input', updateLengthValue);

function updateLengthValue() {
    lengthValue.textContent = lengthRange.value;
}

// Génération du mot de passe
generateBtn.addEventListener('click', generatePassword);

function generatePassword() {
    const length = parseInt(lengthRange.value);
    
    // Vérifier qu'au moins une option est cochée
    if (!uppercaseCheck.checked && !lowercaseCheck.checked && 
        !numbersCheck.checked && !symbolsCheck.checked) {
        showToast('Sélectionnez au moins une option', 'error');
        return;
    }
    
    // Construire le jeu de caractères
    let charSet = '';
    if (uppercaseCheck.checked) charSet += chars.uppercase;
    if (lowercaseCheck.checked) charSet += chars.lowercase;
    if (numbersCheck.checked) charSet += chars.numbers;
    if (symbolsCheck.checked) charSet += chars.symbols;
    
    // Générer le mot de passe
    let password = '';
    for (let i = 0; i < length; i++) {
        password += charSet.charAt(Math.floor(Math.random() * charSet.length));
    }
    
    // Afficher le mot de passe
    passwordText.textContent = password;
    
    // Calculer et afficher la force
    updateStrength(password);
    
    // Ajouter à l'historique
    addToHistory(password);
}

// Copier dans le presse-papier
copyBtn.addEventListener('click', () => {
    const password = passwordText.textContent;
    if (password && password !== 'Votre mot de passe s\'affichera ici') {
        copyToClipboard(password);
    }
});

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copié dans le presse-papier!');
        copyBtn.innerHTML = '<i class="fas fa-check"></i>';
        setTimeout(() => {
            copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
        }, 2000);
    } catch (err) {
        // Fallback pour les navigateurs plus anciens
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showToast('Copié dans le presse-papier!');
    }
}

// Calculer la force du mot de passe
function updateStrength(password) {
    let strength = 0;
    let feedback = '';
    
    // Critères de force
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (password.length >= 16) strength += 1;
    
    const hasLowercase = /[a-z]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSymbols = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password);
    
    if (hasLowercase) strength += 1;
    if (hasUppercase) strength += 1;
    if (hasNumbers) strength += 1;
    if (hasSymbols) strength += 1;
    
    // Déterminer la classe et le texte
    let strengthClass = '';
    if (strength <= 2) {
        strengthClass = 'weak';
        feedback = 'Faible';
    } else if (strength <= 4) {
        strengthClass = 'fair';
        feedback = 'Moyen';
    } else if (strength <= 6) {
        strengthClass = 'good';
        feedback = 'Bon';
    } else {
        strengthClass = 'strong';
        feedback = 'Très fort';
    }
    
    // Mettre à jour l'affichage
    const percentage = (strength / 8) * 100;
    strengthFill.style.width = percentage + '%';
    strengthFill.className = 'strength-fill ' + strengthClass;
    strengthText.textContent = feedback;
}

// Historique
function addToHistory(password) {
    // Ne pas ajouter si c'est le même que le dernier
    if (history.length > 0 && history[0] === password) {
        return;
    }
    
    history.unshift(password);
    
    // Limiter à 10 éléments
    if (history.length > 10) {
        history.pop();
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem('passwordHistory', JSON.stringify(history));
    
    // Mettre à jour l'affichage
    loadHistory();
}

function loadHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">Aucun mot de passe généré</div>';
        return;
    }
    
    historyList.innerHTML = history.map((password, index) => `
        <div class="history-item">
            <span class="history-password">${password}</span>
            <button class="history-copy" onclick="copyHistoryPassword('${password}', this)">
                <i class="fas fa-copy"></i>
            </button>
        </div>
    `).join('');
}

function copyHistoryPassword(password, button) {
    copyToClipboard(password);
    button.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => {
        button.innerHTML = '<i class="fas fa-copy"></i>';
    }, 2000);
}

// Effacer l'historique
clearBtn.addEventListener('click', () => {
    if (confirm('Êtes-vous sûr de vouloir effacer l\'historique ?')) {
        history = [];
        localStorage.removeItem('passwordHistory');
        loadHistory();
    }
});

// Toast message
function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Styles dynamiques pour la force
const style = document.createElement('style');
style.textContent = `
    .strength-fill.weak {
        background: #dc3545;
    }
    .strength-fill.fair {
        background: #ffc107;
    }
    .strength-fill.good {
        background: #28a745;
    }
    .strength-fill.strong {
        background: #007bff;
    }
    .toast.error {
        background: #dc3545;
    }
`;
document.head.appendChild(style);

