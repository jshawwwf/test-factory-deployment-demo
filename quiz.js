"use strict";

const types = [
  { label: "到处看看", title: "风景收集者", description: "你愿意给沿途留一点时间。下次散步可以挑一个没听过名字的站点，下车后找三样平时容易错过的细节。" },
  { label: "亲手试试", title: "周末试做家", description: "你喜欢用一次小尝试记住这段空闲。下次可以拿张废纸、几支笔或一块布，花二十分钟做件小东西。" },
  { label: "一起体验", title: "同行召集人", description: "你喜欢和别人共享刚发现的好去处。下次约一个人各带一件最近喜欢的小物，见面说说它的来历。" }
];

const questions = [
  { title: "下午临时空出两个小时，你想怎么用？", choices: [
    ["去看河边新开通的步道", 0], ["找个教程学做简易纸灯", 1], ["问朋友要不要一起喝茶", 2]
  ] },
  { title: "来到社区集市，你先在哪儿停下？", choices: [
    ["能自己压印布袋的小摊", 1], ["有一桌人在交换旧书的地方", 2], ["能看到街区老照片的展板", 0]
  ] },
  { title: "雨停了，接下来的一个小时选什么？", choices: [
    ["叫上邻居到楼下打会儿球", 2], ["看一看雨后的屋檐和小花园", 0], ["在家试着调配一杯新饮料", 1]
  ] },
  { title: "想给这个周末留个纪念，你会选什么？", choices: [
    ["记下三处顺路发现的小景", 0], ["和同行的人留一张合影", 2], ["做一张带手绘图案的小卡片", 1]
  ] }
];

const element = (id) => document.getElementById(id);
const answers = new Array(questions.length).fill(null);
let current = 0;
let pending = null;

function show(screen, heading) {
  for (const id of ["home", "question", "result"]) {
    element(id).hidden = id !== screen;
  }
  window.scrollTo(0, 0);
  element(heading).focus({ preventScroll: true });
}

function updateProgress() {
  const count = answers.filter((answer) => answer !== null).length;
  element("position").textContent = `第 ${current + 1} / ${questions.length} 题`;
  element("completion").textContent = `已答 ${count} 题`;
  element("progress").max = questions.length;
  element("progress").value = count;
}

function renderQuestion() {
  const question = questions[current];
  element("question-title").textContent = question.title;
  const buttons = question.choices.map(([label, type], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(answers[current] === type));
    button.addEventListener("click", () => {
      answers[current] = type;
      element("feedback").textContent = "";
      updateProgress();
      for (const [otherIndex, other] of buttons.entries()) {
        other.setAttribute("aria-pressed", String(otherIndex === index));
      }
      clearTimeout(pending);
      pending = setTimeout(advance, 260);
    });
    return button;
  });
  element("choices").replaceChildren(...buttons);
  element("previous").disabled = current === 0;
  element("next").textContent = current === questions.length - 1 ? "查看结果" : "下一题";
  element("feedback").textContent = "";
  updateProgress();
  show("question", "question-title");
}

function showResult() {
  const scores = types.map((_, index) => answers.filter((answer) => answer === index).length);
  const winner = types[scores.indexOf(Math.max(...scores))];
  element("result-title").textContent = winner.title;
  element("result-description").textContent = winner.description;
  element("scores").replaceChildren(...types.map(({ label }, index) => {
    const item = document.createElement("li");
    const score = document.createElement("strong");
    score.textContent = `${scores[index]} 分`;
    item.append(label, score);
    return item;
  }));
  show("result", "result-title");
}

function advance() {
  if (element("question").hidden) return;
  clearTimeout(pending);
  pending = null;
  if (answers[current] === null) {
    element("feedback").textContent = "请先选择一个选项。";
  } else if (current === questions.length - 1) {
    showResult();
  } else {
    current += 1;
    renderQuestion();
  }
}

function start() {
  clearTimeout(pending);
  answers.fill(null);
  current = 0;
  renderQuestion();
}

element("start").addEventListener("click", start);
element("start").disabled = false;
element("restart").addEventListener("click", start);
element("previous").addEventListener("click", () => {
  clearTimeout(pending);
  current -= 1;
  renderQuestion();
});
element("next").addEventListener("click", advance);
element("review").addEventListener("click", renderQuestion);
