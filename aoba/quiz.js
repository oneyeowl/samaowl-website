const words = [
  [
    "横断歩道",
    "おうだんほどう",
    "Pedestrian crossing",
    "横断 means crossing and 歩道 means footpath.",
  ],
  [
    "一時停止",
    "いちじていし",
    "Full stop",
    "停止 means a stop. 一時 tells you it is temporary.",
  ],
  [
    "交差点",
    "こうさてん",
    "Junction",
    "交差 means intersecting and 点 means a point.",
  ],
  [
    "環状交差点",
    "かんじょうこうさてん",
    "Roundabout",
    "環状 means ring-shaped. Add it to 交差点 for a circular junction.",
  ],
];
const quiz = document.querySelector("#quiz");
let score = 0;
function question(i, focus = true) {
  if (i === words.length) {
    quiz.innerHTML =
      '<h3 tabindex="-1">You got ' +
      score +
      " out of " +
      words.length +
      '</h3><button class="cta">Try again ↻</button>';
    quiz.querySelector("button").onclick = () => {
      score = 0;
      question(0);
    };
    quiz.querySelector("h3").focus();
    return;
  }
  const [term, reading, answer, why] = words[i];
  quiz.innerHTML = `<small>Question ${i + 1} of ${words.length}</small><h3 tabindex="-1" lang="ja">${term}</h3><div lang="ja">${reading}</div><div class="options"></div><p role="status"></p><button hidden class="cta">${i === words.length - 1 ? "See score" : "Next word"} →</button>`;
  const next = quiz.querySelector(".cta");
  next.onclick = () => question(i + 1);
  for (const index of [2, 0, 3, 1]) {
    const button = document.createElement("button");
    button.textContent = words[index][2];
    button.onclick = () => {
      const correct = index === i;
      if (correct) score++;
      for (const option of quiz.querySelectorAll(".options button")) {
        option.disabled = true;
        if (option.textContent === answer) option.className = "correct";
      }
      if (!correct) button.className = "miss";
      quiz.querySelector("p").textContent =
        (correct ? "Correct! " : "The answer is " + answer + ". ") + why;
      next.hidden = false;
      next.focus({ preventScroll: true });
    };
    quiz.querySelector(".options").append(button);
  }
  if (focus) quiz.querySelector("h3").focus({ preventScroll: true });
}
question(0, false);
