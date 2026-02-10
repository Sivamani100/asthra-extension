const SUPABASE_URL = 'https://waapzsvdvffkkmsgbsxu.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhYXB6c3ZkdmZma2ttc2dic3h1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwMzY0MjksImV4cCI6MjA4NDYxMjQyOX0.BUOfs3opu27l4FvWbqStPKu04PjEfM2jQxsrKH5rL0A';

const API_KEYS = [
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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',
  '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'
];

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "sider-explain",
    title: "Sider: Explain",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "sider-summarize",
    title: "Sider: Summarize",
    contexts: ["selection"]
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'AI_PROMPT') {
    // Legacy support for non-streaming calls if needed, 
    // but we'll primarily move to ports for streaming.
    handleAiChat(request.prompt).then(sendResponse);
    return true;
  }

  if (request.type === 'OPEN_SIDEBAR') {
    chrome.sidePanel.open({ windowId: sender.tab.windowId });
    setTimeout(() => {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDEBAR', text: request.text });
    }, 500);
    sendResponse({ success: true });
    return true;
  }

  // Real Supabase Auth Handlers
  if (request.type === 'AUTH_SIGNUP') {
    supabaseRequest('/auth/v1/signup', 'POST', {
      email: request.email,
      password: request.password,
      data: { full_name: request.name }
    }).then(res => {
      if (res.error) return sendResponse({ error: res.error.message || 'Signup failed' });
      if (res.access_token) saveSession(res);
      sendResponse({ success: true, user: res.user, requiresConfirmation: !res.access_token });
    });
    return true;
  }

  if (request.type === 'AUTH_LOGIN') {
    supabaseRequest('/auth/v1/token?grant_type=password', 'POST', { email: request.email, password: request.password }).then(res => {
      if (res.error) return sendResponse({ error: res.error.message || 'Login failed' });
      saveSession(res);
      sendResponse({ success: true, user: res.user });
    });
    return true;
  }

  if (request.type === 'GET_CHATS') {
    const local = chrome.storage.local.get(['supabase_session']).then(local => {
      if (!local.supabase_session) return sendResponse({ error: 'Auth required' });
      supabaseRequest(`/rest/v1/chats?user_id=eq.${local.supabase_session.user.id}&order=created_at.desc`, 'GET', null, local.supabase_session.access_token)
        .then(sendResponse);
    });
    return true;
  }

  if (request.type === 'SAVE_CHAT') {
    const local = chrome.storage.local.get(['supabase_session']).then(local => {
      if (!local.supabase_session) return sendResponse({ error: 'Auth required' });
      supabaseRequest('/rest/v1/chats', 'POST', {
        user_id: local.supabase_session.user.id,
        title: request.title || 'AI Chat',
        messages: request.messages
      }, local.supabase_session.access_token).then(sendResponse);
    });
    return true;
  }
});

// Handle long-lived connections (streaming) from content/sidepanel scripts
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'ai-stream') return;
  port.onMessage.addListener((msg) => {
    if (msg && msg.type === 'AI_PROMPT') {
      // Start streaming handler which will post chunks back on the port
      handleAiChatStream(msg.prompt, port).catch(err => {
        console.error('handleAiChatStream failed:', err);
        try { port.postMessage({ type: 'error', message: err.message || 'Stream failed' }); } catch(e){}
      });
    }
  });
  port.onDisconnect.addListener(() => {
    // noop for now - future cleanup can go here
  });
});

async function saveSession(res) {
  const session = {
    access_token: res.access_token,
    user: {
      id: res.user.id,
      email: res.user.email,
      name: res.user.user_metadata?.full_name || res.user.email.split('@')[0]
    }
  };
  await chrome.storage.local.set({ supabase_session: session });
  const profile = await supabaseRequest(`/rest/v1/profiles?id=eq.${res.user.id}`, 'GET', null, res.access_token);
  if (profile && profile[0]) {
    await chrome.storage.local.set({ mock_credits: profile[0].credits });
  }
}

async function supabaseRequest(path, method, body, token = null) {
  const headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${token || SUPABASE_KEY}`,
    'Content-Type': 'application/json'
  };
  try {
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    const data = await res.json();
    return data;
  } catch (e) {
    return { error: { message: e.message } };
  }
}

// Lightweight local fallback to produce a concise extractive answer quickly when remote API times out
function localQuickAnswer(prompt) {
  try {
    const extractText = () => {
      let m = prompt.match(/(?:Text:|this:|Selected Context:|Question:)\s*["']?([^"']{10,10000})["']?/i);
      if (m && m[1]) return m[1].trim();
      // Try to find the last quoted block
      m = prompt.match(/"([^"]{10,10000})"/);
      if (m && m[1]) return m[1].trim();
      // Fallback: after first colon
      const idx = prompt.indexOf(':');
      if (idx !== -1) return prompt.slice(idx + 1).trim();
      return prompt;
    };

    const text = extractText();
    if (!text) return 'No quick answer available.';

    // Heuristic: if prompt asks to Summarize/Explain/Translate/Grammar
    const p = prompt.toLowerCase();
    const words = text.split(/\s+/).filter(Boolean);
    if (p.includes('summarize')) {
      return words.slice(0, 20).join(' ');
    }
    if (p.includes('explain')) {
      return words.slice(0, 30).join(' ');
    }
    if (p.includes('translate')) {
      return words.slice(0, 30).join(' ');
    }
    if (p.includes('grammar') || p.includes('correct')) {
      return words.slice(0, 40).join(' ');
    }
    // Default: return a short extractive answer (first 25 words)
    return words.slice(0, 25).join(' ');
  } catch (e) {
    return 'No quick answer available.';
  }
}

async function handleAiChatStream(prompt, port, retryCount = 0) {
  const settings = await chrome.storage.sync.get(['openRouterKey', 'modelId']);
  const local = await chrome.storage.local.get(['supabase_session', 'apiKeyIndex']);

  if (!local.supabase_session) {
    port.postMessage({ type: 'error', error: 'AUTH_REQUIRED', message: 'Please sign in to ASTHRA.' });
    return;
  }

  // Deduct credit in parallel with starting the AI request for speed
  const creditPromise = supabaseRequest('/rest/v1/rpc/deduct_credit', 'POST', { user_uuid: local.supabase_session.user.id }, local.supabase_session.access_token);

  let keyIndex = local.apiKeyIndex || 0;
  let apiKey = (settings.openRouterKey && settings.openRouterKey.trim()) || API_KEYS[keyIndex];
  const isCustomKey = !!(settings.openRouterKey && settings.openRouterKey.trim());
  const model = settings.modelId || 'liquid/lfm-2.5-1.2b-instruct:free';

  try {
    // Prepare buffer variables early so timeout handler can access any partial content
    let fullContent = "";
    let buffer = ""; // Buffering partial lines

    const controller = new AbortController();
    const signal = controller.signal;
    const timeoutMs = 15000; // enforce 15s responsiveness (allow longer streaming)
    const timeoutId = setTimeout(() => {
      try { controller.abort(); } catch (e) {}
      if (fullContent && fullContent.trim().length > 0) {
        port.postMessage({ type: 'done', fullText: fullContent });
      } else {
        const fallback = localQuickAnswer(prompt);
        port.postMessage({ type: 'done', fullText: fallback });
      }
    }, timeoutMs);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal,
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://sider-replica.local",
        "X-Title": "Sider Replica Extension"
      },
      body: JSON.stringify({
        "model": model,
        "stream": true, // Enable streaming
        "messages": [
          { "role": "system", "content": "You are ASTHRA, a highly efficient AI. Respond only with the final concise answer in plain text, no extra commentary." },
          { "role": "user", "content": prompt + "\n\nAnswer only. Provide the final concise answer only, with no additional commentary." }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if ((response.status === 402 || errorData.error?.code === 402) && !isCustomKey && retryCount < API_KEYS.length) {
        keyIndex = (keyIndex + 1) % API_KEYS.length;
        await chrome.storage.local.set({ apiKeyIndex: keyIndex });
        return handleAiChatStream(prompt, port, retryCount + 1);
      }
      throw new Error(errorData.error?.message || `API Error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep the last partial line in buffer

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;

        if (trimmed.startsWith('data: ')) {
          try {
            const dataStr = trimmed.slice(6);
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta?.content || "";
            if (delta) {
              fullContent += delta;
              port.postMessage({ type: 'chunk', text: delta });
            }
          } catch (e) {
            console.warn('ASTHRA: SSE Parse Error', e, trimmed);
          }
        }
      }
    }

    clearTimeout(timeoutId);
    const creditResult = await creditPromise;
    port.postMessage({
      type: 'done',
      fullText: fullContent,
      remainingCredits: creditResult.error ? undefined : creditResult
    });

    if (!creditResult.error) {
      await chrome.storage.local.set({ mock_credits: creditResult });
    }

  } catch (err) {
    console.error('AI Stream Error:', err);
    // If aborted due to timeout, provide a local quick fallback
    if (err && err.name === 'AbortError') {
      const fallback = localQuickAnswer(prompt);
      port.postMessage({ type: 'done', fullText: fallback });
    } else {
      port.postMessage({ type: 'error', message: err.message });
    }
  }
}

async function handleAiChat(prompt, retryCount = 0) {
  // Keeping handleAiChat as a wrapper for non-streaming if needed,
  // but most logic is now in handleAiChatStream.
  try {
    const settings = await chrome.storage.sync.get(['openRouterKey', 'modelId']);
    const local = await chrome.storage.local.get(['supabase_session', 'apiKeyIndex']);
    const model = settings.modelId || 'liquid/lfm-2.5-1.2b-instruct:free';
    let keyIndex = local.apiKeyIndex || 0;
    let apiKey = (settings.openRouterKey && settings.openRouterKey.trim()) || API_KEYS[keyIndex];
    const check = await supabaseRequest('/rest/v1/rpc/deduct_credit', 'POST', { user_uuid: local.supabase_session.user.id }, local.supabase_session.access_token);
    if (check.error || check.code) return { error: check.error?.message || 'No credits left!' };

    const controller = new AbortController();
    const signal = controller.signal;
    const timeoutMs = 15000; // allow longer for synchronous calls too
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal,
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://sider-replica.local",
          "X-Title": "Sider Replica Extension"
        },
        body: JSON.stringify({
          "model": model,
          "messages": [
            { "role": "system", "content": "You are ASTHRA, a highly efficient AI. Respond only with the final concise answer in plain text, no extra commentary." },
            { "role": "user", "content": prompt + "\n\nAnswer only. Provide the final concise answer only, with no additional commentary." }
          ]
        })
      });

      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));
      if (data.error) return { error: data.error.message || 'API Error' };
      await chrome.storage.local.set({ mock_credits: check });
      return { answer: data.choices?.[0]?.message?.content || '', remainingCredits: check };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const fallback = localQuickAnswer(prompt);
        return { answer: fallback };
      }
      return { error: 'Connection failure.' };
    }
  } catch (err) {
    return { error: 'Connection failure.' };
  }
}
