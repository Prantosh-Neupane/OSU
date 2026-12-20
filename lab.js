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
  byId("interpret").textContent = "The orange area covers trips up to "+time+" minutes. Your z-score is ("+time+" - "+mean+") / "+sd+" = "+z.toFixed(2)+".";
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
  byId("count").textContent = "Practice question    "+(current+1)+" OF "+questions.length;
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

const spring = new URLSearchParams(location.search).get("term") === "spring-2027";
if (!spring) byId("results").hidden = false;
const semester = spring ? "Spring 2027" : "Fall 2026";
document.title = "STAT 2013 | " + semester + " | Prantosh Neupane";
byId("termLabel").textContent = "STAT 2013 / " + semester;
document.querySelectorAll(".switch a")[spring ? 1 : 0].setAttribute("aria-current","page");

const chapters = [
  ["Collecting data", "A survey asks 80 students about campus parking. The sample is the 80 respondents. The population is everyone the study aims to describe.", "Would asking only drivers in one parking lot represent all students?", "Probably not. Students who walk or take the bus are unlikely to be included."],
  ["Tables and graphs", "A bar chart compares categories such as travel modes. A histogram groups numeric values such as travel times into intervals.", "Which graph would show how many trips took 10 to 15 minutes?", "A histogram. Each bar counts trips within a time interval."],
  ["Center and spread", "For 2, 4 and 9 minutes, the mean is 5 and the median is 4. The range is 9 minus 2, or 7 minutes.", "Replace 9 with 90. What changes?", "The mean rises to 32 and the range to 88. The median stays at 4."],
  ["Probability rules", "If a bus is late 15% of the time, the probability it is on time or early is 1 minus 0.15, or 0.85.", "If two trips are independent, how likely are both buses to be late?", "Multiply 0.15 by 0.15 to get 0.0225, or 2.25%."],
  ["Discrete random variables", "Count the number of heads in two independent fair coin flips. The possible counts are 0, 1 and 2.", "What is the probability of exactly one head?", "HT and TH are two of four equally likely outcomes, so the probability is 0.5."],
  ["The normal distribution", "A normal commute time with mean 20 and standard deviation 5 puts 25 minutes one standard deviation above the mean.", "What is the z-score for 10 minutes?", "Subtract 20 from 10 and divide by 5. A z-score of -2 means two standard deviations below the mean."],
  ["Sampling distributions", "For independent observations with population standard deviation 12, the standard error of the sample mean is 12 divided by the square root of the sample size.", "How does the standard error change when the sample grows from 36 to 144?", "It falls from 2 to 1. Quadrupling the sample size halves the standard error."],
  ["Confidence intervals", "A sample mean of 24 with a margin of error of 3 gives an interval from 21 to 27.", "What does 95% confidence describe?", "Over many repeated samples, about 95% of intervals constructed this way would contain the true parameter under the model assumptions."],
  ["Hypothesis tests", "Compare the p-value to a significance level chosen before testing. A p-value of 0.03 leads to rejection at the 0.05 level.", "Would you reject at the 0.01 level?", "No. 0.03 exceeds 0.01. Failing to reject does not prove the null hypothesis."],
  ["Correlation and linear regression", "A fitted line predicts a trip time of 5 + 2 times the distance in miles. Each additional mile adds two minutes to the prediction.", "The actual time for four miles is 15 minutes. What is the residual?", "The prediction is 13 minutes. Actual minus predicted gives a residual of 2 minutes."]
];
chapters.forEach(([title, example, question, answer], i) => {
  const lesson = document.createElement("details");
  lesson.id = "chapter-" + (i+1);
  lesson.innerHTML = '<summary><span>Chapter ' + (i+1) + '</span>' + title + '</summary>' +
    '<p>' + example + '</p><p><strong>Try it</strong> &middot; ' + question + '</p>' +
    '<details><summary>Check your answer</summary><p>' + answer + '</p></details>';
  byId("lessons").appendChild(lesson);
});
