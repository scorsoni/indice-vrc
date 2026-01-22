document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENTOS DO DOM ---
    const app = document.getElementById('app');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const addItemForm = document.getElementById('add-item-form');
    const newItemNameInput = document.getElementById('new-item-name');
    const itemsList = document.getElementById('items-list');
    const ratingModal = document.getElementById('rating-modal');
    const modalItemName = document.getElementById('modal-item-name');
    const modalEmoji = document.getElementById('modal-emoji');
    const ratingInput = document.getElementById('rating-input');
    const ratingValue = document.getElementById('rating-value');
    const ratingDescription = document.getElementById('rating-description');
    const emojiIndicator = document.getElementById('emoji-indicator');
    const submitEmoji = document.getElementById('submit-emoji');
    const cancelRatingBtn = document.getElementById('cancel-rating');
    const submitRatingBtn = document.getElementById('submit-rating');
    const deleteModal = document.getElementById('delete-modal');
    const deleteItemName = document.getElementById('delete-item-name');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    const confettiContainer = document.getElementById('confetti-container');
    const toastContainer = document.getElementById('toast-container');
    const mascot = document.getElementById('mascot');
    const floatingEmojisContainer = document.getElementById('floating-emojis');

    // Stats elements
    const totalItemsEl = document.getElementById('total-items');
    const totalVotesEl = document.getElementById('total-votes');
    const dangerCountEl = document.getElementById('danger-count');
    const dangerEmojiEl = document.getElementById('danger-emoji');

    // Share elements
    const shareModal = document.getElementById('share-modal');
    const shareRankingBtn = document.getElementById('share-ranking-btn');
    const downloadRankingBtn = document.getElementById('download-ranking-btn');
    const previewContent = document.getElementById('preview-content');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    const downloadImageBtn = document.getElementById('download-image-btn');
    const nativeShareBtn = document.getElementById('native-share-btn');
    const closeShareModalBtn = document.getElementById('close-share-modal');
    const shareCanvas = document.getElementById('share-canvas');

    // --- ESTADO DA APLICAÇÃO ---
    let items = [];
    let currentItemIndex = -1;
    let deleteItemIndex = -1;
    let shareItemIndex = -1; // Para compartilhar item específico

    const defaultItems = [
        { name: 'Café', ratings: [7, 8], totalScore: 15 },
        { name: 'Creme de Papaia', ratings: [5], totalScore: 5 },
        { name: 'Iogurte de Ameixa', ratings: [6, 7], totalScore: 13 },
        { name: 'Mexicano', ratings: [9, 8, 10], totalScore: 27 },
        { name: 'Japonês', ratings: [3], totalScore: 3 },
        { name: 'Feijoada', ratings: [8, 9, 8], totalScore: 25 },
    ];

    // Emojis para cada nível de rating
    const ratingEmojis = ['😌', '😊', '🙂', '😐', '😬', '😰', '😥', '😫', '🥵', '💀', '☠️'];
    const ratingDescriptions = [
        'Zen total',
        'Suave',
        'Tranquilo',
        'Normal',
        'Moderado',
        'Atenção!',
        'Preocupante',
        'Perigoso!',
        'Crítico!',
        'EMERGÊNCIA!',
        'CHAMAR O SAMU!'
    ];

    // --- FUNÇÕES DE UTILIDADE ---

    const getStatus = (average) => {
        if (average >= 8.5) return { text: 'CHAMAR O SAMU', emoji: '🚨', color: 'danger', class: 'danger' };
        if (average >= 6.5) return { text: 'Perigoso', emoji: '🔥', color: 'warning', class: 'warning' };
        if (average >= 4) return { text: 'Cautela', emoji: '⚠️', color: 'caution', class: 'caution' };
        return { text: 'Seguro', emoji: '✅', color: 'safe', class: 'safe' };
    };

    const calculateAverage = (item) => {
        if (item.ratings.length === 0) return 0;
        return (item.totalScore / item.ratings.length).toFixed(1);
    };

    const getRatingClass = (value) => {
        if (value >= 8) return 'extreme';
        if (value >= 6) return 'high';
        if (value >= 4) return 'medium';
        return 'low';
    };

    // --- FUNÇÕES DE PERSISTÊNCIA ---

    const saveState = () => {
        localStorage.setItem('vcr_items', JSON.stringify(items));
        localStorage.setItem('vcr_theme', document.documentElement.classList.contains('dark'));
    };

    const loadState = () => {
        const savedItems = localStorage.getItem('vcr_items');
        const savedTheme = localStorage.getItem('vcr_theme');

        if (savedTheme === 'true') {
            document.documentElement.classList.add('dark');
            themeIcon.textContent = '🌙';
        } else {
            themeIcon.textContent = '☀️';
        }

        if (savedItems) {
            items = JSON.parse(savedItems);
        } else {
            items = defaultItems;
        }
    };

    // --- FUNÇÕES DE ANIMAÇÃO ---

    const createFloatingEmojis = () => {
        const emojis = ['💩', '🚽', '📰', '🧻', '💨', '🌪️'];
        floatingEmojisContainer.innerHTML = '';

        for (let i = 0; i < 8; i++) {
            const emoji = document.createElement('div');
            emoji.className = 'floating-emoji';
            emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            emoji.style.left = `${Math.random() * 100}%`;
            emoji.style.top = `${Math.random() * 100}%`;
            emoji.style.animationDelay = `${Math.random() * 10}s`;
            emoji.style.fontSize = `${1.5 + Math.random() * 2}rem`;
            floatingEmojisContainer.appendChild(emoji);
        }
    };

    const showConfetti = (type = 'success') => {
        const emojis = type === 'danger'
            ? ['💩', '🔥', '💀', '☠️', '🚨']
            : ['🎉', '✨', '🌟', '💫', '🎊'];

        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
                confettiContainer.appendChild(confetti);

                setTimeout(() => confetti.remove(), 3000);
            }, i * 50);
        }
    };

    const showToast = (message, emoji = '💩', type = 'warning') => {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span class="text-2xl">${emoji}</span><span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('hiding');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    const animateMascot = () => {
        mascot.classList.add('celebrating');
        setTimeout(() => mascot.classList.remove('celebrating'), 1500);
    };

    // --- FUNÇÕES DE ESTATÍSTICAS ---

    const updateStats = () => {
        const totalItems = items.length;
        const totalVotes = items.reduce((sum, item) => sum + item.ratings.length, 0);
        const dangerCount = items.filter(item => calculateAverage(item) >= 6.5).length;

        // Animar números
        animateNumber(totalItemsEl, parseInt(totalItemsEl.textContent), totalItems);
        animateNumber(totalVotesEl, parseInt(totalVotesEl.textContent), totalVotes);
        animateNumber(dangerCountEl, parseInt(dangerCountEl.textContent), dangerCount);

        // Atualizar emoji de perigo
        if (dangerCount > 3) {
            dangerEmojiEl.textContent = '🚨';
            dangerEmojiEl.classList.add('animate-shake');
        } else if (dangerCount > 0) {
            dangerEmojiEl.textContent = '⚠️';
            dangerEmojiEl.classList.remove('animate-shake');
        } else {
            dangerEmojiEl.textContent = '✅';
            dangerEmojiEl.classList.remove('animate-shake');
        }
    };

    const animateNumber = (element, from, to) => {
        const duration = 500;
        const start = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.floor(from + (to - from) * progress);
            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    };

    // --- FUNÇÕES DE RENDERIZAÇÃO ---

    const renderItems = () => {
        items.sort((a, b) => calculateAverage(b) - calculateAverage(a));
        itemsList.innerHTML = '';

        if (items.length === 0) {
            itemsList.innerHTML = `
                <div class="empty-state bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                    <div class="empty-emoji">🚽</div>
                    <h3 class="text-xl font-bold mt-4 mb-2">Nenhum item ainda!</h3>
                    <p class="text-gray-500 dark:text-gray-400">Adicione um alimento para começar a avaliar o risco de VCR.</p>
                </div>
            `;
            updateStats();
            return;
        }

        items.forEach((item, index) => {
            const average = parseFloat(calculateAverage(item));
            const status = getStatus(average);
            const ratingCount = item.ratings.length;
            const progressWidth = (average / 10) * 100;

            const itemElement = document.createElement('div');
            itemElement.className = `item-card ${status.class} bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-md cursor-pointer stagger-item`;
            itemElement.dataset.index = index;
            itemElement.innerHTML = `
                <div class="flex justify-between items-start gap-4">
                    <div class="flex-grow">
                        <div class="flex items-center gap-2 mb-2">
                            <h3 class="text-lg font-bold">${item.name}</h3>
                            <button class="item-share-btn text-purple-400 hover:text-purple-600 text-lg" data-share="${index}" title="Compartilhar">
                                📤
                            </button>
                            <button class="delete-btn text-red-400 hover:text-red-600 text-lg" data-delete="${index}" title="Deletar">
                                🗑️
                            </button>
                        </div>
                        <div class="progress-bar mb-2">
                            <div class="progress-fill ${status.class}" style="width: ${progressWidth}%"></div>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="status-badge ${status.class}">
                                <span>${status.emoji}</span>
                                <span>${status.text}</span>
                            </span>
                            <span class="vote-counter">
                                <span class="vote-icon">🗳️</span>
                                <span>${ratingCount} ${ratingCount === 1 ? 'voto' : 'votos'}</span>
                            </span>
                        </div>
                    </div>
                    <div class="score-circle ${status.class}">
                        ${average}
                    </div>
                </div>
            `;
            itemsList.appendChild(itemElement);
        });

        updateStats();
        saveState();
    };

    // --- FUNÇÕES DO MODAL DE RATING ---

    const openRatingModal = (index) => {
        currentItemIndex = index;
        const item = items[index];
        modalItemName.textContent = item.name;
        ratingInput.value = 5;
        updateRatingDisplay(5);
        ratingModal.classList.remove('hidden');
        ratingModal.classList.add('flex');
    };

    const closeRatingModal = (animate = true) => {
        if (animate) {
            const modalContent = ratingModal.querySelector('.modal-content');
            modalContent.classList.add('closing');
            setTimeout(() => {
                ratingModal.classList.add('hidden');
                ratingModal.classList.remove('flex');
                modalContent.classList.remove('closing');
                currentItemIndex = -1;
            }, 300);
        } else {
            ratingModal.classList.add('hidden');
            ratingModal.classList.remove('flex');
            currentItemIndex = -1;
        }
    };

    const updateRatingDisplay = (value) => {
        value = parseInt(value);
        ratingValue.textContent = value;
        ratingValue.className = `rating-display ${getRatingClass(value)}`;
        emojiIndicator.textContent = ratingEmojis[value];
        ratingDescription.textContent = ratingDescriptions[value];
        modalEmoji.textContent = ratingEmojis[value];

        // Animar emoji se valor alto
        if (value >= 8) {
            emojiIndicator.classList.add('pulsing');
            submitEmoji.textContent = '🚨';
        } else {
            emojiIndicator.classList.remove('pulsing');
            submitEmoji.textContent = '✅';
        }
    };

    // --- FUNÇÕES DO MODAL DE DELETE ---

    const openDeleteModal = (index) => {
        deleteItemIndex = index;
        deleteItemName.textContent = `"${items[index].name}"`;
        deleteModal.classList.remove('hidden');
        deleteModal.classList.add('flex');
    };

    const closeDeleteModal = () => {
        const modalContent = deleteModal.querySelector('.modal-content');
        modalContent.classList.add('closing');
        setTimeout(() => {
            deleteModal.classList.add('hidden');
            deleteModal.classList.remove('flex');
            modalContent.classList.remove('closing');
            deleteItemIndex = -1;
        }, 300);
    };

    // --- FUNÇÕES DE COMPARTILHAMENTO ---

    const generateShareText = (itemIndex = -1) => {
        if (itemIndex >= 0 && items[itemIndex]) {
            // Compartilhar item específico
            const item = items[itemIndex];
            const average = calculateAverage(item);
            const status = getStatus(average);
            return `🚽 Índice VCR - ${item.name}\n\n` +
                   `📊 Nota: ${average}/10\n` +
                   `${status.emoji} Status: ${status.text}\n` +
                   `🗳️ Votos: ${item.ratings.length}\n\n` +
                   `Descubra o índice de risco dos seus alimentos!\n` +
                   `#ÍndiceVCR #VontadeRepentinaDeCagar 💩`;
        } else {
            // Compartilhar ranking completo
            const topItems = items.slice(0, 5);
            let text = `🚽 Meu Ranking VCR - Top ${topItems.length} Alimentos Perigosos!\n\n`;

            topItems.forEach((item, index) => {
                const average = calculateAverage(item);
                const status = getStatus(average);
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '▪️';
                text += `${medal} ${item.name}: ${average} ${status.emoji}\n`;
            });

            text += `\nDescubra quais alimentos te fazem correr pro banheiro!\n`;
            text += `#ÍndiceVCR #VontadeRepentinaDeCagar 💩`;

            return text;
        }
    };

    const updateSharePreview = (itemIndex = -1) => {
        if (itemIndex >= 0 && items[itemIndex]) {
            const item = items[itemIndex];
            const average = calculateAverage(item);
            const status = getStatus(average);

            previewContent.innerHTML = `
                <div class="font-bold text-lg mb-1">${item.name}</div>
                <div class="text-3xl font-extrabold ${status.class === 'danger' ? 'text-red-500' : status.class === 'warning' ? 'text-amber-500' : status.class === 'caution' ? 'text-yellow-500' : 'text-green-500'}">${average}</div>
                <div class="text-sm">${status.emoji} ${status.text}</div>
            `;
        } else {
            const topItems = items.slice(0, 3);
            let html = '<div class="text-left space-y-1">';
            topItems.forEach((item, index) => {
                const average = calculateAverage(item);
                const status = getStatus(average);
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
                html += `<div class="flex justify-between items-center text-xs">
                    <span>${medal} ${item.name}</span>
                    <span class="font-bold">${average} ${status.emoji}</span>
                </div>`;
            });
            html += '</div>';
            previewContent.innerHTML = html;
        }
    };

    const generateShareImage = async (itemIndex = -1) => {
        const canvas = shareCanvas;
        const ctx = canvas.getContext('2d');

        // Tamanho maior do canvas para melhor qualidade
        const width = 500;
        const height = itemIndex >= 0 ? 420 : 520;
        canvas.width = width;
        canvas.height = height;

        // Função auxiliar para desenhar retângulo arredondado
        const roundRect = (x, y, w, h, r) => {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.closePath();
        };

        // Função para desenhar barra de progresso
        const drawProgressBar = (x, y, w, h, progress, color) => {
            // Fundo da barra
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            roundRect(x, y, w, h, h / 2);
            ctx.fill();

            // Preenchimento
            const fillWidth = (w * progress) / 10;
            if (fillWidth > 0) {
                const barGradient = ctx.createLinearGradient(x, y, x + fillWidth, y);
                barGradient.addColorStop(0, color);
                barGradient.addColorStop(1, shadeColor(color, -20));
                ctx.fillStyle = barGradient;
                roundRect(x, y, Math.max(fillWidth, h), h, h / 2);
                ctx.fill();
            }
        };

        // Função para escurecer/clarear cor
        const shadeColor = (color, percent) => {
            const num = parseInt(color.replace('#', ''), 16);
            const amt = Math.round(2.55 * percent);
            const R = (num >> 16) + amt;
            const G = (num >> 8 & 0x00FF) + amt;
            const B = (num & 0x0000FF) + amt;
            return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
                (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
                (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
        };

        // Fundo escuro com gradiente sutil
        const bgGradient = ctx.createLinearGradient(0, 0, width, height);
        bgGradient.addColorStop(0, '#111827');  // gray-900
        bgGradient.addColorStop(0.5, '#1F2937'); // gray-800
        bgGradient.addColorStop(1, '#111827');  // gray-900
        ctx.fillStyle = bgGradient;
        roundRect(0, 0, width, height, 32);
        ctx.fill();

        // Padrão de fundo sutil com emojis
        ctx.globalAlpha = 0.05;
        for (let i = 0; i < width; i += 40) {
            for (let j = 0; j < height; j += 40) {
                ctx.font = '18px Arial';
                ctx.fillText('💩', i + (j % 80 === 0 ? 20 : 0), j);
            }
        }
        ctx.globalAlpha = 1;

        // Borda interna com gradiente amber
        const borderGradient = ctx.createLinearGradient(0, 0, width, height);
        borderGradient.addColorStop(0, '#F59E0B');
        borderGradient.addColorStop(0.5, '#D97706');
        borderGradient.addColorStop(1, '#F59E0B');
        ctx.strokeStyle = borderGradient;
        ctx.lineWidth = 3;
        roundRect(12, 12, width - 24, height - 24, 26);
        ctx.stroke();

        // Emojis decorativos nos cantos
        ctx.font = '32px Arial';
        ctx.globalAlpha = 0.2;
        ctx.fillText('💩', 30, 45);
        ctx.fillText('💩', width - 50, 45);
        ctx.fillText('💩', 30, height - 25);
        ctx.fillText('💩', width - 50, height - 25);
        ctx.globalAlpha = 1;

        // Header com sombra
        ctx.textAlign = 'center';

        // Emoji principal (cocô) com sombra e brilho
        ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 5;
        ctx.font = '72px Arial';
        ctx.fillText('💩', width / 2, 75);
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Título com gradiente amber/dourado
        ctx.font = 'bold 32px Inter, Arial, sans-serif';
        const titleGradient = ctx.createLinearGradient(width / 2 - 100, 0, width / 2 + 100, 0);
        titleGradient.addColorStop(0, '#F59E0B');
        titleGradient.addColorStop(0.5, '#FBBF24');
        titleGradient.addColorStop(1, '#F59E0B');
        ctx.fillStyle = titleGradient;
        ctx.fillText('Índice VCR', width / 2, 115);

        // Subtítulo
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '14px Inter, Arial, sans-serif';
        ctx.fillText('Vontade Repentina de Cagar', width / 2, 137);

        // Linha decorativa amber
        const lineGradient = ctx.createLinearGradient(80, 0, width - 80, 0);
        lineGradient.addColorStop(0, 'transparent');
        lineGradient.addColorStop(0.2, '#F59E0B');
        lineGradient.addColorStop(0.8, '#F59E0B');
        lineGradient.addColorStop(1, 'transparent');
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(80, 153);
        ctx.lineTo(width - 80, 153);
        ctx.stroke();

        if (itemIndex >= 0 && items[itemIndex]) {
            // ===== CARD DE ITEM ÚNICO =====
            const item = items[itemIndex];
            const average = parseFloat(calculateAverage(item));
            const status = getStatus(average);
            const ratingCount = item.ratings.length;

            // Card principal escuro com sombra
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 25;
            ctx.shadowOffsetY = 10;
            ctx.fillStyle = '#374151'; // gray-700
            roundRect(35, 175, width - 70, 190, 20);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;

            // Borda do card
            ctx.strokeStyle = '#4B5563'; // gray-600
            ctx.lineWidth = 1;
            roundRect(35, 175, width - 70, 190, 20);
            ctx.stroke();

            // Borda colorida no topo do card
            const borderColor = status.class === 'danger' ? '#EF4444' :
                               status.class === 'warning' ? '#F59E0B' :
                               status.class === 'caution' ? '#EAB308' : '#22C55E';
            ctx.fillStyle = borderColor;
            roundRect(35, 175, width - 70, 8, 4);
            ctx.fill();

            // Nome do alimento
            ctx.fillStyle = '#F9FAFB'; // gray-50
            ctx.font = 'bold 26px Inter, Arial, sans-serif';
            ctx.fillText(item.name, width / 2, 220);

            // Emoji de status
            ctx.font = '48px Arial';
            ctx.fillText(status.emoji, width / 2, 275);

            // Score grande com brilho
            ctx.shadowColor = borderColor;
            ctx.shadowBlur = 15;
            ctx.fillStyle = borderColor;
            ctx.font = 'bold 56px Inter, Arial, sans-serif';
            ctx.fillText(average.toFixed(1), width / 2, 335);
            ctx.shadowBlur = 0;

            // Barra de progresso
            drawProgressBar(60, 352, width - 120, 12, average, borderColor);

            // Texto de status
            ctx.fillStyle = '#D1D5DB'; // gray-300
            ctx.font = 'bold 16px Inter, Arial, sans-serif';
            ctx.fillText(status.text.toUpperCase(), width / 2, 387);

            // Contador de votos
            ctx.fillStyle = '#9CA3AF'; // gray-400
            ctx.font = '12px Inter, Arial, sans-serif';
            ctx.fillText(`${ratingCount} ${ratingCount === 1 ? 'avaliação' : 'avaliações'}`, width / 2, 407);

        } else {
            // ===== RANKING =====
            const topItems = items.slice(0, 5);
            let yPos = 175;

            // Título do ranking
            ctx.fillStyle = '#78350F';
            ctx.font = 'bold 18px Inter, Arial, sans-serif';
            ctx.fillText('🏆 TOP ALIMENTOS PERIGOSOS', width / 2, yPos);
            yPos += 30;

            topItems.forEach((item, index) => {
                const average = parseFloat(calculateAverage(item));
                const status = getStatus(average);
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;

                const borderColor = status.class === 'danger' ? '#EF4444' :
                                   status.class === 'warning' ? '#F59E0B' :
                                   status.class === 'caution' ? '#EAB308' : '#22C55E';

                // Card do item com sombra
                ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
                ctx.shadowBlur = 8;
                ctx.shadowOffsetY = 3;
                ctx.fillStyle = 'white';
                roundRect(35, yPos, width - 70, 52, 12);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.shadowOffsetY = 0;

                // Borda lateral colorida
                ctx.fillStyle = borderColor;
                roundRect(35, yPos, 6, 52, 3);
                ctx.fill();

                // Medalha/posição
                ctx.textAlign = 'left';
                if (index < 3) {
                    ctx.font = '24px Arial';
                    ctx.fillText(medal, 55, yPos + 35);
                } else {
                    ctx.fillStyle = '#9CA3AF';
                    ctx.font = 'bold 14px Inter, Arial, sans-serif';
                    ctx.fillText(medal, 58, yPos + 32);
                }

                // Nome do item
                ctx.fillStyle = '#1F2937';
                ctx.font = '16px Inter, Arial, sans-serif';
                const maxNameWidth = 200;
                let itemName = item.name;
                if (ctx.measureText(itemName).width > maxNameWidth) {
                    while (ctx.measureText(itemName + '...').width > maxNameWidth) {
                        itemName = itemName.slice(0, -1);
                    }
                    itemName += '...';
                }
                ctx.fillText(itemName, 95, yPos + 25);

                // Barra de progresso pequena
                drawProgressBar(95, yPos + 35, 150, 6, average, borderColor);

                // Score e emoji
                ctx.textAlign = 'right';
                ctx.fillStyle = borderColor;
                ctx.font = 'bold 22px Inter, Arial, sans-serif';
                ctx.fillText(average.toFixed(1), width - 75, yPos + 30);

                ctx.font = '20px Arial';
                ctx.fillText(status.emoji, width - 45, yPos + 32);

                yPos += 60;
            });

            ctx.textAlign = 'center';
        }

        // Footer estilizado
        ctx.fillStyle = 'rgba(120, 53, 15, 0.6)';
        ctx.font = 'bold 11px Inter, Arial, sans-serif';
        ctx.fillText('indice-vcr.app', width / 2, height - 35);

        ctx.fillStyle = 'rgba(120, 53, 15, 0.4)';
        ctx.font = '10px Inter, Arial, sans-serif';
        ctx.fillText('#ÍndiceVCR  •  #VontadeRepentinaDeCagar', width / 2, height - 18);

        return canvas.toDataURL('image/png');
    };

    const downloadImage = async (itemIndex = -1) => {
        try {
            const dataUrl = await generateShareImage(itemIndex);
            const link = document.createElement('a');
            link.download = `indice-vcr-${itemIndex >= 0 ? items[itemIndex].name.toLowerCase().replace(/\s+/g, '-') : 'ranking'}.png`;
            link.href = dataUrl;
            link.click();
            showToast('Imagem baixada!', '📥', 'success');
        } catch (error) {
            showToast('Erro ao gerar imagem', '❌', 'danger');
            console.error(error);
        }
    };

    const shareToNetwork = (network, itemIndex = -1) => {
        const text = encodeURIComponent(generateShareText(itemIndex));
        const url = encodeURIComponent(window.location.href);

        const urls = {
            whatsapp: `https://wa.me/?text=${text}`,
            twitter: `https://twitter.com/intent/tweet?text=${text}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?quote=${text}`,
            telegram: `https://t.me/share/url?url=${url}&text=${text}`
        };

        if (urls[network]) {
            window.open(urls[network], '_blank', 'width=600,height=400');
            showToast(`Abrindo ${network}...`, '📤', 'success');
        }
    };

    const copyShareText = (itemIndex = -1) => {
        const text = generateShareText(itemIndex);
        navigator.clipboard.writeText(text).then(() => {
            showToast('Texto copiado!', '📋', 'success');
        }).catch(() => {
            showToast('Erro ao copiar', '❌', 'danger');
        });
    };

    const nativeShare = async (itemIndex = -1) => {
        if (!navigator.share) return;

        try {
            const text = generateShareText(itemIndex);
            await navigator.share({
                title: 'Índice VCR',
                text: text,
                url: window.location.href
            });
            showToast('Compartilhado!', '✅', 'success');
        } catch (error) {
            if (error.name !== 'AbortError') {
                showToast('Erro ao compartilhar', '❌', 'danger');
            }
        }
    };

    const openShareModal = (itemIndex = -1) => {
        shareItemIndex = itemIndex;
        updateSharePreview(itemIndex);

        // Mostrar botão de share nativo se disponível
        if (navigator.share) {
            nativeShareBtn.classList.remove('hidden');
        }

        shareModal.classList.remove('hidden');
        shareModal.classList.add('flex');
    };

    const closeShareModal = () => {
        const modalContent = shareModal.querySelector('.modal-content');
        modalContent.classList.add('closing');
        setTimeout(() => {
            shareModal.classList.add('hidden');
            shareModal.classList.remove('flex');
            modalContent.classList.remove('closing');
            shareItemIndex = -1;
        }, 300);
    };

    // --- MANIPULADORES DE EVENTOS ---

    // Toggle de tema
    themeToggle.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        themeIcon.textContent = isDark ? '🌙' : '☀️';
        saveState();
    });

    // Adicionar item
    addItemForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newItemName = newItemNameInput.value.trim();

        if (!newItemName) return;

        if (items.some(item => item.name.toLowerCase() === newItemName.toLowerCase())) {
            showToast('Esse item já existe na lista!', '🚫', 'danger');
            newItemNameInput.classList.add('animate-shake');
            setTimeout(() => newItemNameInput.classList.remove('animate-shake'), 500);
            return;
        }

        items.push({ name: newItemName, ratings: [], totalScore: 0 });
        newItemNameInput.value = '';
        renderItems();
        showToast(`"${newItemName}" adicionado!`, '✅', 'success');
        animateMascot();
    });

    // Clique na lista de itens
    itemsList.addEventListener('click', (e) => {
        // Verificar se clicou no botão de share
        const shareBtn = e.target.closest('[data-share]');
        if (shareBtn) {
            e.stopPropagation();
            const index = parseInt(shareBtn.dataset.share, 10);
            openShareModal(index);
            return;
        }

        // Verificar se clicou no botão de delete
        const deleteBtn = e.target.closest('[data-delete]');
        if (deleteBtn) {
            e.stopPropagation();
            const index = parseInt(deleteBtn.dataset.delete, 10);
            openDeleteModal(index);
            return;
        }

        // Abrir modal de rating
        const itemElement = e.target.closest('[data-index]');
        if (itemElement) {
            const index = parseInt(itemElement.dataset.index, 10);
            openRatingModal(index);
        }
    });

    // Slider de rating
    ratingInput.addEventListener('input', () => {
        updateRatingDisplay(ratingInput.value);
    });

    // Cancelar rating
    cancelRatingBtn.addEventListener('click', () => {
        closeRatingModal();
    });

    // Submeter rating
    submitRatingBtn.addEventListener('click', () => {
        if (currentItemIndex > -1) {
            const newRating = parseInt(ratingInput.value, 10);
            items[currentItemIndex].ratings.push(newRating);
            items[currentItemIndex].totalScore += newRating;

            if (newRating >= 9) {
                showToast('URGENTE: Procure um banheiro AGORA!', '🚨', 'danger');
                showConfetti('danger');
            } else if (newRating >= 7) {
                showToast('Alerta Laranja! Cuidado...', '⚠️', 'warning');
            } else if (newRating <= 2) {
                showToast('Que sortudo! Seguro!', '✅', 'success');
                showConfetti('success');
            }

            animateMascot();
            renderItems();
            closeRatingModal();
        }
    });

    // Cancelar delete
    cancelDeleteBtn.addEventListener('click', () => {
        closeDeleteModal();
    });

    // Confirmar delete
    confirmDeleteBtn.addEventListener('click', () => {
        if (deleteItemIndex > -1) {
            const deletedName = items[deleteItemIndex].name;
            items.splice(deleteItemIndex, 1);
            renderItems();
            closeDeleteModal();
            showToast(`"${deletedName}" removido!`, '🗑️', 'warning');
        }
    });

    // Fechar modais com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (!ratingModal.classList.contains('hidden')) {
                closeRatingModal();
            }
            if (!deleteModal.classList.contains('hidden')) {
                closeDeleteModal();
            }
            if (!shareModal.classList.contains('hidden')) {
                closeShareModal();
            }
        }
    });

    // Fechar modais clicando fora
    ratingModal.addEventListener('click', (e) => {
        if (e.target === ratingModal) {
            closeRatingModal();
        }
    });

    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            closeDeleteModal();
        }
    });

    // Mascote interativo
    mascot.addEventListener('click', () => {
        const messages = [
            'Bom dia! Já foi hoje?',
            'Lembre-se: fibras são suas amigas!',
            'Mantenha a calma e procure um banheiro!',
            'VCR é coisa séria!',
            'Nunca confie em um peido!',
            'Café + nervoso = perigo!',
            'Feijoada: uso com responsabilidade'
        ];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        showToast(randomMessage, '💩', 'warning');
        animateMascot();
    });

    // Easter eggs nos logos
    document.getElementById('logo-toilet').addEventListener('click', () => {
        showConfetti('success');
        showToast('Boa sorte na próxima visita!', '🚽', 'success');
    });

    document.getElementById('logo-poop').addEventListener('click', () => {
        showConfetti('danger');
        showToast('Ah não... lá vamos nós!', '💩', 'danger');
    });

    // --- EVENTOS DE COMPARTILHAMENTO ---

    // Abrir modal de compartilhamento
    shareRankingBtn.addEventListener('click', () => {
        if (items.length === 0) {
            showToast('Adicione itens para compartilhar!', '📋', 'warning');
            return;
        }
        openShareModal(-1);
    });

    // Download direto do ranking
    downloadRankingBtn.addEventListener('click', () => {
        if (items.length === 0) {
            showToast('Adicione itens para baixar!', '📋', 'warning');
            return;
        }
        downloadImage(-1);
    });

    // Botões de redes sociais no modal
    shareModal.querySelectorAll('.share-social-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const network = btn.dataset.network;
            shareToNetwork(network, shareItemIndex);
        });
    });

    // Copiar texto
    copyLinkBtn.addEventListener('click', () => {
        copyShareText(shareItemIndex);
    });

    // Download imagem no modal
    downloadImageBtn.addEventListener('click', () => {
        downloadImage(shareItemIndex);
    });

    // Share nativo
    nativeShareBtn.addEventListener('click', () => {
        nativeShare(shareItemIndex);
    });

    // Fechar modal de share
    closeShareModalBtn.addEventListener('click', closeShareModal);

    shareModal.addEventListener('click', (e) => {
        if (e.target === shareModal) {
            closeShareModal();
        }
    });

    // --- INICIALIZAÇÃO ---
    loadState();
    createFloatingEmojis();
    renderItems();

    // Atualizar emojis flutuantes periodicamente
    setInterval(createFloatingEmojis, 30000);

});
