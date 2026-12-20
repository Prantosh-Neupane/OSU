(() => {
  const chatUrl = location.hostname === "prantosh-neupane.github.io"
    ? "https://osu-a8b1.vercel.app/api/chat"
    : "/api/chat";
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
    div.textContent = (role === "user" ? "You: " : "Chatbot: ") + text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  const invite = document.getElementById("chat-invite");
  const inviteKey = "portfolio.chat.invited";
  function dismissInvite() {
    invite.hidden = true;
    try { localStorage.setItem(inviteKey, "yes"); } catch {}
  }
  try {
    if (!localStorage.getItem(inviteKey)) {
      invite.hidden = false;
      localStorage.setItem(inviteKey, "yes");
    }
  } catch {}
  document.getElementById("try-chat").onclick = () => toggleChat(true);
  document.getElementById("dismiss-chat").onclick = dismissInvite;

  function toggleChat(forceOpen = null) {
    if (!chatContainer) return;
    const isOpen = chatContainer.style.display === "flex";
    const next = forceOpen === null ? !isOpen : forceOpen;
    dismissInvite();
    chatToggle.setAttribute("aria-expanded", String(next));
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

  addMessage("ai", "Ask anything about Prantosh.");
  const history = [];
  const guide = [
    [/^(hi|hello|hey)[!. ]*$/i, "Hi! Try asking about the mean, median, standard deviation, or Prantosh's projects."],
    [/standard deviation/i, "Standard deviation measures spread around the mean. If trips average 20 minutes with a standard deviation of 5, a 25-minute trip is one standard deviation above average."],
    [/median/i, "Sort the values and take the middle one. For an even count, average the two middle values. The median of 2, 4, 100 is 4."],
    [/\bmean\b|average/i, "Add all values and divide by their count. For 3, 5 and 7, the mean is 15 / 3 = 5."],
    [/normal distribution/i, "A normal distribution is a symmetric bell curve. Half the area is below the mean. Try the sliders in StatLab."],
    [/p[- ]?value/i, "Assuming the null hypothesis and model hold, the p-value is the probability of a result at least as extreme as the observed one."],
    [/projects/i, "Prantosh's projects include soccer clustering, healthcare microservices and streaming data. See Featured Projects on the homepage."],
    [/prantosh|stat ?2013/i, "Prantosh is a Statistics and ML PhD candidate at Oklahoma State University. He taught 88 STAT 2013 students in Fall 2026. Open StatLab for practice."]
  ];
  function showGuide(message, pending, reason) {
    history.length = 0;
    chatStatus.textContent = "Study guide";
    const answer = guide.find(([pattern]) => pattern.test(message))?.[1];
    pending.textContent = reason + " " + (answer ? "Study guide: " + answer :
      "Try a guide topic such as median, standard deviation or projects.");
  }
  window.sendMessage = async function () {
    const message = userInput.value.trim();
    if (!message || chatSend.disabled) return;
    chatSend.disabled = true;
    userInput.value = "";
    addMessage("user", message);
    const pending = addMessage("ai", "Thinking...");
    try {
      const response = await fetch(chatUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
        signal: AbortSignal.timeout(30000)
      });
      if (!response.ok) {
        const {error} = await response.json().catch(() => ({})) || {};
        showGuide(message, pending, error === "rate_limit" ? "Gemini is at its usage limit." :
          error === "missing_key" ? "Gemini is not configured." : "Live chat is unavailable.");
        return;
      }
      const { reply } = await response.json();
      pending.textContent = "Chatbot: " + reply;
      history.push({role:"user",content:message},{role:"assistant",content:reply.slice(0,1500)});
      if (history.length > 4) history.splice(0,2);
      chatStatus.textContent = "Connected";
    } catch {
      showGuide(message, pending, "Live chat is unavailable.");
    } finally {
      chatSend.disabled = false;
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  };
})();
