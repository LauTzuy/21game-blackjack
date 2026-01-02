const suits = ["spades", "hearts", "diamonds", "clubs"];
const ranks = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
const values = {
  A:11, "2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,"10":10,J:10,Q:10,K:10
};

let deck, player, dealer;
let win = 0, lose = 0;

const record = document.getElementById("record");
const result = document.getElementById("result");
const info = document.getElementById("info");

const dealerCards = document.getElementById("dealer-cards");
const playerCards = document.getElementById("player-cards");
const dealerPoint = document.getElementById("dealer-point");
const playerPoint = document.getElementById("player-point");

const dealBtn = document.getElementById("deal");
const hitBtn = document.getElementById("hit");
const standBtn = document.getElementById("stand");

function playSound(name){
  new Audio(`sounds/${name}.wav`).play().catch(()=>{});
}

function newDeck(){
  deck = [];
  for (let s of suits)
    for (let r of ranks)
      deck.push({r,s});
  deck.sort(()=>Math.random()-0.5);
}

function handValue(hand){
  let total = 0, aces = 0;
  for (let c of hand){
    total += values[c.r];
    if (c.r === "A") aces++;
  }
  while (total > 21 && aces--){
    total -= 10;
  }
  return total;
}

function render(hideDealer){
  dealerCards.innerHTML = "";
  playerCards.innerHTML = "";

  dealer.forEach((c,i)=>{
    const img = document.createElement("img");
    img.src = hideDealer && i === 1
      ? "imgs/back_dark.png"
      : `imgs/${c.s}_${c.r}.png`;
    dealerCards.appendChild(img);
  });

  player.forEach(c=>{
    const img = document.createElement("img");
    img.src = `imgs/${c.s}_${c.r}.png`;
    playerCards.appendChild(img);
  });

  playerPoint.textContent = `玩家點數：${handValue(player)}`;
  dealerPoint.textContent = hideDealer
    ? "莊家點數：？"
    : `莊家點數：${handValue(dealer)}`;
}

function countdown(sec, cb){
  if (sec <= 0) return cb();
  info.textContent = `${sec} 秒後繼續遊戲`;
  setTimeout(()=>countdown(sec-1, cb),1000);
}

function showResult(text, color){
  result.textContent = text;
  result.style.color = color;
  result.classList.remove("hidden");
}

function startRound(){
  result.classList.add("hidden");
  info.textContent = "請選擇是否要牌";
  newDeck();
  player = [];
  dealer = [];

  dealBtn.disabled = true;
  hitBtn.disabled = true;
  standBtn.disabled = true;

  let step = 0;
  const dealAnim = ()=>{
    if (step < 4){
      (step % 2 === 0 ? player : dealer).push(deck.pop());
      playSound("deal");
      render(true);
      step++;
      setTimeout(dealAnim, 400);
    } else {
      hitBtn.disabled = false;
      standBtn.disabled = false;
    }
  };
  dealAnim();
}

hitBtn.onclick = ()=>{
  player.push(deck.pop());
  playSound("deal");
  render(true);
  if (handValue(player) > 21){
    lose++;
    endRound("💥 爆牌 💥", "red");
  }
};

standBtn.onclick = ()=>{
  hitBtn.disabled = true;
  standBtn.disabled = true;
  render(false);
  playSound("flip");

  const dealerPlay = ()=>{
    if (handValue(dealer) < 17){
      dealer.push(deck.pop());
      playSound("deal");
      render(false);
      setTimeout(dealerPlay, 800);
    } else check();
  };
  dealerPlay();
};

function check(){
  const p = handValue(player);
  const d = handValue(dealer);
  if (d > 21 || p > d){
    win++;
    endRound("🎉 本局勝利 🎉", "gold");
    playSound("win");
  } else {
    lose++;
    endRound("❌ 本局失敗 ❌", "red");
    playSound("lose");
  }
}

function endRound(text, color){
  record.textContent = `戰績：${win} 勝 ${lose} 負`;
  showResult(text, color);
  hitBtn.disabled = true;
  standBtn.disabled = true;

  if (win === 3 || lose === 3){
    countdown(5, resetGame);
  } else {
    countdown(3, startRound);
  }
}

function resetGame(){
  win = lose = 0;
  record.textContent = "戰績：0 勝 0 負";
  startRound();
}

dealBtn.onclick = startRound;
