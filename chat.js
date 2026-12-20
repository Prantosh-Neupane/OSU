(() => {
  const chatToggle = document.getElementById("chat-toggle");
  const chatContainer = document.getElementById("chat-container");
  const chatMessages = document.getElementById("chat-messages");
  const userInput = document.getElementById("user-input");
  const chatClose = document.getElementById("chat-close");
  const chatSend = document.getElementById("chat-send");
  const chatStatus = document.getElementById("chat-status");

  function addMessage(role, text) {
    if (!chatMessages) return null;
    const div = document.createElement("div");
    div.className = `msg ${role}`;
    div.textContent = (role === "user" ? "You: " : "AI: ") + text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  function toggleChat(forceOpen = null) {
    if (!chatContainer) return;
    const isOpen = chatContainer.style.display === "flex";
    const next = forceOpen === null ? !isOpen : forceOpen;
    chatContainer.style.display = next ? "flex" : "none";
    if (next && userInput) userInput.focus();
  }

  if (chatToggle) {
    chatToggle.addEventListener("click", () => toggleChat());
    chatToggle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleChat();
      }
    });
  }

  if (chatClose) {
    chatClose.addEventListener("click", () => toggleChat(false));
  }

  if (chatSend) {
    chatSend.addEventListener("click", () => window.sendMessage?.());
  }

  if (userInput) {
    userInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") window.sendMessage?.();
    });
  }

  addMessage("ai", "Ask about STAT 2013 or Prantosh's work. Questions go to OpenAI. Leave out personal information and double-check answers.");
  const history = [];
  window.sendMessage = async function () {
    const message = userInput.value.trim();
    if (!message || chatSend.disabled) return;
    chatSend.disabled = true;
    userInput.value = "";
    addMessage("user", message);
    const pending = addMessage("ai", "Thinking...");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
        signal: AbortSignal.timeout(30000)
      });
      if (!response.ok) {
        const {error} = await response.json().catch(() => ({})) || {};
        const reasons = {
          missing_key: "This deployment is missing its AI key.",
          authentication: "OpenAI rejected the site's API key.",
          quota: "The site's OpenAI API quota is exhausted.",
          access: "The site's API project lacks access.",
          model: "The selected AI model is unavailable.",
          rate_limit: "Too many requests. Please try again shortly.",
          timeout: "The AI took too long. Please retry.",
          connection: "The server could not complete the OpenAI request.",
          request: "OpenAI rejected the request format."
        };
        chatStatus.textContent = "Unavailable";
        pending.textContent = reasons[error] || "Chat unavailable (HTTP " + response.status + "). Please try again later.";
        return;
      }
      const { reply } = await response.json();
      pending.textContent = "AI: " + reply;
      history.push({role:"user",content:message},{role:"assistant",content:reply.slice(0,1500)});
      if (history.length > 4) history.splice(0,2);
      chatStatus.textContent = "Connected";
    } catch {
      chatStatus.textContent = "Unavailable";
      pending.textContent = "Chat is unavailable. You can still use the STAT 2013 lab and quizzes.";
    } finally {
      chatSend.disabled = false;
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  };
})();
