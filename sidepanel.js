const modelList = [
    { id: 'deepseek/deepseek-r1-0528:free', name: 'DeepSeek R1' },
    { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B' },
    { id: 'xiaomi/mimo-v2-flash:free', name: 'Mimo v2 Flash' },
    { id: 'nvidia/nemotron-nano-12b-v2-vl:free', name: 'Nemotron Nano 12B VL' },
    { id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air' },
    { id: 'nvidia/nemotron-nano-9b-v2:free', name: 'Nemotron Nano 9B' },
    { id: 'liquid/lfm-2.5-1.2b-instruct:free', name: 'LFM 2.5 1.2B' },
    { id: 'allenai/molmo-2-8b:free', name: 'Molmo 2 8B' },
    { id: 'qwen/qwen-2.5-vl-7b-instruct:free', name: 'Qwen 2.5 VL' }
];

document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const modelSelect = document.getElementById('sidebar-model-select');
    const responseArea = document.getElementById('ai-response-area');
    const featureGrid = document.getElementById('feature-grid');
    const mainMenuBtn = document.getElementById('main-menu-btn');
    const creditValue = document.getElementById('promo-count-value');

    const welcomeScreen = document.getElementById('welcome-screen');
    const siderLogoDrop = document.querySelector('.sider-logo-drop');
    const micBtn = document.getElementById('sidebar-mic');

    let chatHistory = [];

    // --- Initialization ---
    modelSelect.innerHTML = modelList.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

    chrome.storage.sync.get(['modelId'], (res) => {
        modelSelect.value = res.modelId || 'deepseek/deepseek-r1-0528:free';
    });

    loadHistory();
    syncCredits();

    // --- Model Select Handler ---
    modelSelect.onchange = (ev) => {
        chrome.storage.sync.set({ modelId: ev.target.value });
    };

    if (micBtn) {
        micBtn.onclick = () => {
            addMessage('ai', '## Voice Intelligence\nVoice input is being prepared. Stay tuned!');
        };
    }

    async function fetchPageContext() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.id) return null;
            const results = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => document.body.innerText.slice(0, 5000) // Get first 5k chars
            });
            return results[0].result;
        } catch (e) {
            console.error("Context fetch failed:", e);
            return null;
        }
    }

    // --- Welcome Actions ---
    document.querySelectorAll('.hero-btn').forEach(btn => {
        btn.onclick = async () => {
            const action = btn.getAttribute('data-action');
            if (action === 'Full Screen Chat') {
                chrome.tabs.create({ url: 'index.html' });
                return;
            }

            handleFeatureAction(action);

            if (action === 'Summarize' || action === 'Search' || action === 'AI Slides') {
                const context = await fetchPageContext();
                if (context) {
                    addMessage('user', `**Context from Current Page:** ${context.slice(0, 100)}...`);
                    // Append context to the hidden prompt or prefix
                    chatInput.value += `\n\n[CONTEXT]: ${context}`;
                }
            }

            handleSend();
        };
    });

    // --- Menu Toggle ---
    if (mainMenuBtn) {
        mainMenuBtn.onclick = (e) => { e.stopPropagation(); featureGrid.classList.toggle('active'); };
    }
    document.addEventListener('click', () => { if (featureGrid) featureGrid.classList.remove('active'); });
    if (featureGrid) featureGrid.onclick = (e) => e.stopPropagation();

    // --- Feature Grid Handlers ---
    document.querySelectorAll('.feature-item').forEach(item => {
        item.onclick = () => {
            const action = item.getAttribute('data-action');
            if (featureGrid) featureGrid.classList.remove('active');
            handleFeatureAction(action);
        };
    });

    // --- Toolbar Handlers ---
    document.querySelectorAll('.as-sidebar-act').forEach(btn => {
        btn.onclick = () => {
            const promptPrefix = btn.getAttribute('data-prompt');
            if (promptPrefix) {
                chatInput.value = promptPrefix + ' ';
                chatInput.focus();
            } else {
                // If it's a generic icon like Scissors/Refine from the top toolbar
                const title = btn.getAttribute('title') || 'Action';
                if (title.includes('Polish')) {
                    chatInput.value = 'Polish the prose and correct errors in this text: ';
                } else if (title.includes('Link')) {
                    chatInput.value = 'Link this context with contemporary trends: ';
                } else if (title.includes('passage')) {
                    chatInput.value = 'Explain this passage in simple terms: ';
                }
                chatInput.focus();
            }
        };
    });

    // --- Hero Section Special Buttons ---
    const researchToggle = document.getElementById('research-toggle');
    const thinkToggle = document.getElementById('think-toggle');

    // --- Utility Handlers ---
    const newChatBtn = document.getElementById('sidebar-new-btn');
    if (newChatBtn) {
        newChatBtn.onclick = () => {
            chatHistory = [];
            chrome.storage.local.set({ chat_history: [] });
            welcomeScreen.style.display = 'flex';
            responseArea.style.display = 'none';
            responseArea.innerHTML = '';
            chatInput.value = '';
            chatInput.focus();
        };
    }

    const historyBtn = document.getElementById('sidebar-history-btn');
    if (historyBtn) {
        historyBtn.onclick = () => {
            showResponseArea();
            addMessage('ai', '## Chat History Management\nYour conversation is automatically saved. You can export or clear it from the Settings menu.');
        };
    }

    const scrollBtn = document.querySelector('.scroll-bottom');
    if (scrollBtn) { scrollBtn.onclick = scrollToBottom; }

    const footerIcons = {
        'footer-gift': () => { showResponseArea(); addMessage('ai', '## Rewards Center\nDaily credits and premium perks are coming soon to your account! ⚡'); },
        'footer-heart': () => { showResponseArea(); addMessage('ai', '## Feedback & Support\nYour experience matters! Reach us at support@asthra.ai for priority help.'); },
        'footer-help': () => { showResponseArea(); addMessage('ai', '## Help & Documentation\nEverything you need to master ASTHRA is available at [docs.asthra.ai](https://docs.asthra.ai)'); },
        'footer-mail': () => { showResponseArea(); addMessage('ai', '## Enterprise Support\nNeed a custom solution? Contact our sales team for ASTHRA Enterprise.'); }
    };

    Object.keys(footerIcons).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.onclick = footerIcons[id];
    });

    document.querySelectorAll('.pill-btn').forEach(btn => {
        btn.onclick = () => {
            btn.classList.toggle('active');
        };
    });

    // --- Message Listeners ---
    chrome.runtime.onMessage.addListener((request) => {
        if (request.type === 'OPEN_SIDEBAR' && request.text) {
            showResponseArea();
            addMessage('user', `**Context:** ${request.text}`);
            chatInput.focus();
        }
    });

    // --- Chat Engine ---
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
    });

    function showResponseArea() {
        if (welcomeScreen) welcomeScreen.style.display = 'none';
        if (responseArea) responseArea.style.display = 'flex';
    }

    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text) return;

        showResponseArea();
        if (!document.getElementById('msg-' + text)) { // Basic dedupe
            addMessage('user', text);
        }
        chatInput.value = '';
        chatInput.disabled = true;

        const isThink = thinkToggle && thinkToggle.classList.contains('active');
        const isResearch = researchToggle && researchToggle.classList.contains('active');
        let prefix = '';
        if (isThink) prefix += '[REASONING] ';
        if (isResearch) prefix += '[RESEARCH] ';

        const loadingId = addMessage('ai', 'Thinking...', true);
        const loadingEl = document.getElementById(loadingId);
        loadingEl.classList.add('as-thinking-pulse');
        let fullAnswer = "";

        const port = chrome.runtime.connect({ name: 'ai-stream' });
        port.postMessage({ type: 'AI_PROMPT', prompt: prefix + text });

        port.onMessage.addListener((msg) => {
            if (msg.type === 'chunk') {
                if (loadingEl.classList.contains('as-thinking-pulse')) {
                    loadingEl.classList.remove('as-thinking-pulse');
                    loadingEl.innerHTML = '';
                }
                fullAnswer += msg.text;
                loadingEl.innerHTML = renderMarkdown(fullAnswer);
            } else if (msg.type === 'done') {
                chatInput.disabled = false;
                chatInput.focus();
                chatHistory.push({ role: 'ai', content: msg.fullText });
                saveHistory();
                syncCredits();
                port.disconnect();
            } else if (msg.type === 'error') {
                chatInput.disabled = false;
                chatInput.focus();
                if (msg.error === 'AUTH_REQUIRED') {
                    loadingEl.innerHTML = `<p style="color:#7c3aed; font-weight:700;">Please sign in to ASTHRA to continue.</p>`;
                } else {
                    loadingEl.innerHTML = `<p style="color:red">Error: ${msg.message || 'Connection failed.'}</p>`;
                }
                loadingEl.classList.remove('as-thinking-pulse');
                port.disconnect();
            }
        });
    }

    // --- UI Helpers ---
    function addMessage(role, content, isLoading = false) {
        const id = 'msg-' + Date.now();
        const html = `
            <div class="${role === 'user' ? 'user-bubble' : 'ai-message-card'}" id="${id}">
                ${renderMarkdown(content)}
            </div>
        `;
        responseArea.insertAdjacentHTML('beforeend', html);
        if (!isLoading) {
            chatHistory.push({ role, content });
            saveHistory();
        }
        scrollToBottom();
        return id;
    }

    function renderMarkdown(text) {
        if (!text) return '';

        // Handle Code Blocks
        let html = text.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang}">${code.trim()}</code></pre>`;
        });

        // Handle Inline Code
        html = html.replace(/`(.*?)`/g, '<code>$1</code>');

        // Handle Bold and Italic
        html = html.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        html = html.replace(/\*(.*?)\*/g, '<i>$1</i>');

        // Handle Headers
        html = html.replace(/### (.*?)\n/g, '<h3>$1</h3>');
        html = html.replace(/## (.*?)\n/g, '<h3>$1</h3>');
        html = html.replace(/# (.*?)\n/g, '<h3>$1</h3>');

        // Handle Lists
        html = html.replace(/^- (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/^\d+\. (.*?)$/gm, '<li>$1</li>');

        // Wrap adjacent <li> in <ul> if needed (simplified)
        html = html.replace(/(<li>.*<\/li>)/g, '<ul>$1</ul>');
        html = html.replace(/<\/ul>\s*<ul>/g, '');

        // Handle Links
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

        // Newlines
        html = html.replace(/\n\n/g, '<br><br>');
        html = html.replace(/\n/g, '<br>');

        return html;
    }

    // Streaming updates handled directly in handleSend for performance.

    function scrollToBottom() {
        const main = document.querySelector('.main-content');
        if (main) main.scrollTo({ top: main.scrollHeight, behavior: 'smooth' });
    }

    async function loadHistory() {
        const res = await chrome.storage.local.get(['chat_history']);
        if (res.chat_history && res.chat_history.length > 0) {
            chatHistory = res.chat_history;
            showResponseArea();
            responseArea.innerHTML = '';
            chatHistory.forEach(msg => {
                const bubbleClass = msg.role === 'user' ? 'user-bubble' : 'ai-message-card';
                responseArea.insertAdjacentHTML('beforeend', `<div class="${bubbleClass}">${renderMarkdown(msg.content)}</div>`);
            });
            scrollToBottom();
        }
    }

    function saveHistory() { chrome.storage.local.set({ chat_history: chatHistory }); }

    function syncCredits() {
        chrome.storage.local.get(['mock_credits'], (res) => {
            if (creditValue) creditValue.innerText = res.mock_credits || '0';
        });
    }

    // --- Pulse Animation Style ---
    const sidepanelStyle = document.createElement('style');
    sidepanelStyle.textContent = `
        @keyframes asThinkingPulse {
            0% { opacity: 0.5; }
            50% { opacity: 1; }
            100% { opacity: 0.5; }
        }
        .as-thinking-pulse {
            animation: asThinkingPulse 1.5s infinite ease-in-out !important;
            color: #7c3aed !important;
            font-weight: 500;
        }
    `;
    document.head.appendChild(sidepanelStyle);

    function handleFeatureAction(action) {
        const prompts = {
            'Grammar': 'Check and fix the grammar of this text:',
            'Translate': 'Translate the following into clear English:',
            'OCR': 'Extract and format text from this context:',
            'Write': 'Draft a professional continuation of this:',
            'Agent': 'As a specialized agent, help me with:',
            'Painter': 'Generate an image of:',
            'ChatPDF': 'Analyze this document section:',
            'Ask': 'Explain this concept simply:',
            'Search': 'Perform a deep search on:',
            'AI Slides': 'Draft a presentation outline for:',
            'Summarize': 'Summarize the highlights of this page:'
        };
        chatInput.value = (prompts[action] || action + ':') + ' ';
        chatInput.focus();
    }
});
