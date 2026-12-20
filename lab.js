const byId = id => document.getElementById(id);
const sliders = [...document.querySelectorAll(".lab input")];
function draw() {
  const [mean, sd, time] = sliders.map(input => {
    input.previousElementSibling.value = input.value + " min";
    return Number(input.value);
  });
  const z = (time - mean) / sd;
  // Integrate the standard normal density from zero to |z| by midpoint rule.
  const step = Math.abs(z) / 1000;
  let area = 0;
  for (let i = 0; i < 1000; i++) {
    const x = (i + .5) * step;
    area += step * Math.exp(-x*x/2) / Math.sqrt(2*Math.PI);
  }
  const percent = 50 + Math.sign(z)*100*area;
  byId("chance").textContent = percent < .05 ? "<0.1%" : percent >= 99.95 ? ">99.9%" : percent.toFixed(1)+"%";
  const points = Array.from({length:451}, (_,i) =>
    (20+i*.8)+","+(160-280/sd*Math.exp(-.5*((i/10-mean)/sd)**2)));
  const cutoff = 20+time*8;
  byId("curve").setAttribute("d","M"+points.join(" "));
  byId("shade").setAttribute("d","M20 160 L"+points.slice(0,time*10+1).join(" ")+" L"+cutoff+" 160Z");
  byId("limit").setAttribute("d","M"+cutoff+" 10V160");
  byId("ticks").innerHTML = Array.from({length:10},(_,i)=>'<text x="'+(20+i*40)+'" y="180">'+i*5+'</text>').join("");
  byId("interpret").textContent = "The teal area covers trips up to "+time+" minutes. Your z-score is ("+time+" - "+mean+") / "+sd+" = "+z.toFixed(2)+".";
}
sliders.forEach(input => input.oninput = draw);
byId("reset").onclick = () => {
  sliders.forEach(input => input.value = input.defaultValue);
  draw();
};
draw();

const questions = [
  ["If you allow exactly the mean travel time, what is your chance of arriving on time?",["25%","50%","100%"],1,"The normal curve is symmetric. Half its area lies on each side of the mean."],
  ["Your trips took 18, 19, 20, 21 and 75 minutes. Which summary is least affected by the long delay?",["Mean","Range","Median"],2,"The middle value stays at 20 even if the longest trip becomes 100 minutes."],
  ["A trip takes 28 minutes. The mean is 20 and the standard deviation is 4. How far above the mean is it?",["2 standard deviations","4 standard deviations","8 standard deviations"],0,"Subtract the mean and divide by the standard deviation. (28 - 20) / 4 = 2."],
  ["You have 25 minutes and the mean is 20. What happens if the standard deviation drops from 5 to 2?",["Less likely to arrive on time","More likely","No change"],1,"More trips cluster near 20 minutes. The deadline moves from 1 to 2.5 standard deviations above the mean."]
];
let current = 0;
function showQuestion() {
  const [prompt, choices, answer, why] = questions[current];
  byId("count").textContent = "02 / PRACTICE    "+(current+1)+" OF "+questions.length;
  byId("question").textContent = prompt;
  byId("feedback").textContent = "";
  const next = byId("next");
  next.hidden = true;
  next.textContent = current === questions.length-1 ? "Practice again" : "Next question";
  byId("choices").replaceChildren(...choices.map((choice,i)=>{
    const button = document.createElement("button");
    button.textContent = choice;
    button.onclick = () => {
      byId("feedback").textContent = (i === answer ? "Correct! " : "Try again. ")+why;
      next.hidden = i !== answer;
    };
    return button;
  }));
}
byId("next").onclick = () => {
  current = (current+1)%questions.length;
  showQuestion();
  byId("choices").firstChild.focus();
};
showQuestion();
