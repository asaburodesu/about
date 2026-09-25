// 全国行脚のタイル地図：日付で絞り込み、店名の表示、表示時の点灯
(() => {
  const map = document.querySelector("[data-angya]");
  if (!map) return;

  const tiles = [...map.querySelectorAll(".tile")];
  const buttons = [...map.querySelectorAll("[data-day-button]")];
  const detail = map.querySelector("[data-day-detail]");
  const tip = map.querySelector("[data-tip]");
  const frame = map.querySelector(".tiles-frame");
  const summary = detail.innerHTML;
  const dates = ["", "12月12日", "12月13日", "12月14日", "12月15日", "12月16日", "12月17日", "12月18日", "12月19日", "12月20日", "12月21日"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const renderDay = (day) => {
    if (day === "all") {
      detail.innerHTML = summary;
      return;
    }

    const visits = tiles.filter((tile) => tile.dataset.day === day);
    const head = el("p", "dd-head", `${day}日目`);
    head.append(el("small", "", dates[Number(day)]));
    detail.replaceChildren(head);

    if (visits.length === 0) {
      detail.append(el("p", "dd-text", "この日は私用のため、行脚はお休み。3日間の車移動の疲れを取る休養日になりました。"));
      return;
    }

    const list = el("ol", "dd-list");
    visits.forEach((tile) => {
      const item = el("li");
      item.append(
        el("span", "dd-n", tile.querySelector(".tile-n").textContent),
        el("span", "dd-time", tile.dataset.time),
      );
      const place = el("span", "", tile.dataset.shop);
      place.append(el("span", "dd-pref", `（${tile.dataset.pref}）`));
      item.append(place);
      list.append(item);
    });
    detail.append(list);
  };

  const timers = [];
  const finishIntro = () => {
    timers.forEach(clearTimeout);
    map.classList.remove("is-armed");
  };

  const select = (day) => {
    finishIntro();
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.dayButton === day));
    });
    tiles.forEach((tile) => {
      tile.classList.toggle("is-dim", day !== "all" && tile.dataset.day !== day);
    });
    renderDay(day);
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.dayButton));
  });

  // タイルを押すと、その日の行程を表示する
  tiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      const current = buttons.find((b) => b.getAttribute("aria-pressed") === "true");
      const day = current && current.dataset.dayButton === tile.dataset.day ? "all" : tile.dataset.day;
      select(day);
    });

    tile.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      const frameBox = frame.getBoundingClientRect();
      const box = tile.getBoundingClientRect();
      const n = tile.querySelector(".tile-n").textContent;
      tip.replaceChildren(
        el("strong", "", `${n}. ${tile.dataset.shop}`),
        document.createTextNode(`${tile.dataset.pref}、${tile.dataset.day}日目 ${tile.dataset.time}`),
      );
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      const x = Math.min(Math.max(box.left - frameBox.left + box.width / 2, half), frameBox.width - half);
      tip.style.left = `${x}px`;
      tip.style.top = `${box.top - frameBox.top}px`;
      tile.classList.add("is-hot");
    });

    tile.addEventListener("pointerleave", () => {
      tip.hidden = true;
      tile.classList.remove("is-hot");
    });
  });

  // 画面に入ったら、回った順番どおりに1から47まで点灯する
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  map.classList.add("is-armed");
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    tiles.forEach((tile, i) => {
      timers.push(setTimeout(() => tile.classList.add("is-lit"), 180 + i * 55));
    });
    timers.push(setTimeout(finishIntro, 180 + tiles.length * 55 + 400));
  }, { threshold: 0.3 });
  observer.observe(map.querySelector(".tiles"));
})();
