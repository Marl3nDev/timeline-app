import './styles.css';
import { parseCoordinates, formatCoordinates, getUserLocation } from './utils.js';

class TimelineApp {
    constructor() {
        this.posts = [];
        this.init();
    }

    init() {
        this.setupElements();
        this.setupEventListeners();
        this.loadSamplePosts();
    }

    setupElements() {
        this.timeline = document.getElementById('timeline');
        this.postInput = document.getElementById('postInput');
        this.addPostBtn = document.getElementById('addPostBtn');
        this.coordinateModal = document.getElementById('coordinateModal');
        this.coordinateInput = document.getElementById('coordinateInput');
        this.confirmCoordinates = document.getElementById('confirmCoordinates');
        this.cancelCoordinates = document.getElementById('cancelCoordinates');
        this.coordinateError = document.getElementById('coordinateError');
    }

    setupEventListeners() {
        this.addPostBtn.addEventListener('click', () => this.handleAddPost());
        
        this.postInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleAddPost();
            }
        });

        this.confirmCoordinates.addEventListener('click', () => this.handleManualCoordinates());
        this.cancelCoordinates.addEventListener('click', () => this.closeCoordinateModal());
        
        this.coordinateModal.addEventListener('click', (e) => {
            if (e.target === this.coordinateModal) {
                this.closeCoordinateModal();
            }
        });

        this.coordinateInput.addEventListener('input', () => {
            this.clearCoordinateError();
        });
    }

    async handleAddPost() {
        const text = this.postInput.value.trim();
        
        if (!text) {
            this.showError('Пожалуйста, введите текст поста');
            return;
        }

        try {
            // Пытаемся получить геолокацию
            const coordinates = await getUserLocation();
            this.addPost('text', text, coordinates);
            this.postInput.value = '';
        } catch (error) {
            // Если геолокация недоступна, показываем модальное окно
            this.showCoordinateModal(text);
        }
    }

    showCoordinateModal(pendingText) {
        this.pendingText = pendingText;
        this.coordinateModal.classList.add('show');
        this.coordinateInput.focus();
    }

    closeCoordinateModal() {
        this.coordinateModal.classList.remove('show');
        this.coordinateInput.value = '';
        this.clearCoordinateError();
        this.pendingText = null;
    }

    handleManualCoordinates() {
        const input = this.coordinateInput.value.trim();
        
        if (!input) {
            this.showCoordinateError('Пожалуйста, введите координаты');
            return;
        }

        try {
            const coordinates = parseCoordinates(input);
            this.addPost('text', this.pendingText, coordinates);
            this.closeCoordinateModal();
            this.postInput.value = '';
        } catch (error) {
            this.showCoordinateError(error.message);
        }
    }

    showCoordinateError(message) {
        this.coordinateError.textContent = message;
        this.coordinateError.classList.add('show');
    }

    clearCoordinateError() {
        this.coordinateError.textContent = '';
        this.coordinateError.classList.remove('show');
    }

    showError(message) {
        alert(message);
    }

    addPost(type, content, coordinates, mediaUrl = null) {
        const post = {
            id: Date.now(),
            type,
            content,
            coordinates,
            mediaUrl,
            timestamp: new Date()
        };

        this.posts.unshift(post);
        this.renderPost(post);
    }

    renderPost(post) {
        const postElement = document.createElement('div');
        postElement.className = 'post';
        postElement.dataset.postId = post.id;

        const typeClass = post.type;
        const typeName = post.type === 'text' ? 'Текст' : 
                         post.type === 'audio' ? 'Аудио' : 'Видео';

        postElement.innerHTML = `
            <div class="post-header">
                <span class="post-type ${typeClass}">${typeName}</span>
                <span class="post-coordinates">
                    📍 ${formatCoordinates(post.coordinates.latitude, post.coordinates.longitude)}
                </span>
            </div>
            <div class="post-content">
                ${post.type === 'text' ? 
                    `<div class="post-text">${this.escapeHtml(post.content)}</div>` :
                    this.renderMediaContent(post)
                }
            </div>
            <div class="post-timestamp">
                ${this.formatTimestamp(post.timestamp)}
            </div>
        `;

        // Добавляем в начало timeline
        this.timeline.insertBefore(postElement, this.timeline.firstChild);

        // Добавляем обработчики для медиа
        if (post.type !== 'text') {
            this.setupMediaControls(postElement, post);
        }
    }

    renderMediaContent(post) {
        if (post.type === 'audio') {
            return `
                <div class="post-text">${this.escapeHtml(post.content)}</div>
                <div class="media-controls">
                    <button class="play-btn" data-action="play">▶️ Play</button>
                    <span>Аудио запись</span>
                </div>
            `;
        } else if (post.type === 'video') {
            return `
                <div class="post-text">${this.escapeHtml(post.content)}</div>
                <div class="media-controls">
                    <button class="play-btn" data-action="play">▶️ Play</button>
                    <span>Видео запись</span>
                </div>
            `;
        }
        return '';
    }

    setupMediaControls(postElement, post) {
        const playBtn = postElement.querySelector('.play-btn');
        
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (post.type === 'audio') {
                    this.playAudio(post);
                } else if (post.type === 'video') {
                    this.playVideo(post);
                }
            });
        }
    }

    playAudio(post) {
        // Заглушка для воспроизведения аудио
        console.log('Playing audio:', post);
        alert('Воспроизведение аудио (заглушка)');
    }

    playVideo(post) {
        // Заглушка для воспроизведения видео
        console.log('Playing video:', post);
        alert('Воспроизведение видео (заглушка)');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatTimestamp(date) {
        const options = {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleString('ru-RU', options);
    }

    loadSamplePosts() {
        // Добавляем пример поста для демонстрации
        this.addPost('text', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.', {
            latitude: 51.50851,
            longitude: -0.12572
        });

        // Пример аудио поста
        this.addPost('audio', 'Запись голосового сообщения', {
            latitude: 51.50851,
            longitude: -0.12572
        });

        // Пример видео поста
        this.addPost('video', 'Запись короткого видео', {
            latitude: 51.50851,
            longitude: -0.12572
        });
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    new TimelineApp();
});
