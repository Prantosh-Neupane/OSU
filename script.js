document.getElementById("year").textContent = new Date().getFullYear();


const feedbackUrl = location.hostname === "prantosh-neupane.github.io"
  ? "https://osu-a8b1.vercel.app/api/feedback"
  : "/api/feedback";
const published = document.getElementById("published");
async function showReviews() {
  try {
    const response = await fetch(feedbackUrl);
    if (!response.ok) throw new Error();
    const reviews = await response.json();
    published.replaceChildren(...reviews.map(review => {
      const card = document.createElement("article");
      const heading = document.createElement("strong");
      heading.textContent = [review.name || "Anonymous", review.term, review.rating].filter(Boolean).join("  /  ");
      const body = document.createElement("p");
      body.textContent = review.body;
      card.append(heading, body);
      return card;
    }));
    if (!reviews.length) published.textContent = "No published reviews yet.";
  } catch {
    published.textContent = "Reviews are unavailable right now.";
  }
}
showReviews();

for (const form of document.querySelectorAll(".note")) {
  const status = document.createElement("p");
  status.className = "wide";
  status.setAttribute("role", "status");
  form.append(status);
  const button = form.querySelector("button");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    if (!data.body.trim()) {
      status.textContent = "Please enter some text first.";
      return;
    }
    button.disabled = true;
    status.textContent = "Sending...";
    try {
      const response = await fetch(feedbackUrl, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...data,kind:form.dataset.kind})
      });
      if (!response.ok || !(await response.json()).saved) throw new Error();
      form.reset();
      status.textContent = data.kind === "review" ? "Thank you! Your review is awaiting approval." : "Your private message was received.";
    } catch {
      status.textContent = "Delivery could not be confirmed. Your text is still here. Please try again later.";
    } finally {
      button.disabled = false;
    }
  });
}
