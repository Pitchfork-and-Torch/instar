/* INSTAR page boot. One entry per page, chosen by <body data-page>. */
(function () {
  const I = window.INSTAR;
  if (!I) return;

  function $(id) {
    return document.getElementById(id);
  }
  function say(el, kind, text) {
    if (!el) return;
    el.className = kind ? "note " + kind : "note";
    el.textContent = text;
  }
  function gate(hash, stage, next, okText) {
    I.bindGate({
      form: "gate",
      input: "guess",
      status: "status",
      brief: "brief",
      hash: hash,
      stage: stage,
      next: next,
      okText: okText,
    });
  }

  const PAGES = {
    hello: function () {
      I.mark("hello");
      I.mountContinue();
    },

    nymph: function () {
      I.mark("hello");
      $("ct").textContent = INSTAR_PUZZLE.vigenereCipher;
      gate("nymph", "nymph", "/soil/", "The soil opens.");
    },

    soil: function () {
      $("coords").innerHTML = (INSTAR_PUZZLE.bookCoords || [])
        .map(function (c) {
          return "<code>" + c + "</code>";
        })
        .join("");
      gate("soil", "soil", "/tunnel/", "Dig the last row.");
    },

    tunnel: function () {
      I.mark("soil");
      const out = $("out");
      const status = $("status");
      function chosen() {
        const f = $("file").files[0];
        if (!f) say(status, "", "Choose the wing.");
        return f;
      }
      $("lsb").addEventListener("submit", async function (e) {
        e.preventDefault();
        const f = chosen();
        if (!f) return;
        try {
          const text = await INSTAR_STEGO.lsbExtract(f);
          out.textContent = text || "(no null-terminated UTF-8 in red LSB)";
          if (/\/song\//.test(text)) {
            I.mark("tunnel");
            say(status, "ok", "The song is a picture. Follow the path.");
          } else {
            say(status, "", "");
          }
        } catch (err) {
          say(status, "bad", "That file did not open as an image. Try a PNG.");
        }
      });
      $("str").addEventListener("click", async function () {
        const f = chosen();
        if (!f) return;
        try {
          const found = await INSTAR_STEGO.stringsDump(f, 8);
          out.textContent = found.join("\n") || "(no strings)";
          say(status, "", "");
        } catch (err) {
          say(status, "bad", "That file could not be read.");
        }
      });
    },

    song: function () {
      I.mark("tunnel");
      $("paint").addEventListener("click", async function () {
        const canvas = $("spec");
        const status = $("status");
        try {
          const res = await fetch("/media/emergence.wav");
          if (!res.ok) throw new Error("missing");
          const blob = await res.blob();
          await INSTAR_SPEC.drawFile(new File([blob], "emergence.wav"), canvas, {
            nfft: $("nfft").value,
            hop: $("hop").value,
            gain: $("gain").value,
          });
          canvas.setAttribute("aria-label", "Spectrogram of the emergence recording");
        } catch (err) {
          canvas.setAttribute("aria-label", "Spectrogram did not paint");
          say(status, "bad", "The spectrogram did not paint.");
        }
      });
      gate("song", "song", "/prime/", "A prime year is a lock.");
    },

    prime: function () {
      const r = INSTAR_PUZZLE.rsa;
      $("rsa").textContent = "n = " + r.n + "\ne = " + r.e + "\nc = [" + r.c.join(", ") + "]";
      gate("prime", "prime", "/liber/", "The book of runes opens.");
    },

    liber: function () {
      const rows = Object.keys(INSTAR_RUNES.MAP)
        .map(function (k) {
          return "<tr><td>" + k + "</td><td>" + INSTAR_RUNES.MAP[k] + "</td></tr>";
        })
        .join("");
      $("tbl").innerHTML =
        '<caption class="sr-only">Futhorc sound values</caption>' +
        '<tr><th scope="col">Rune</th><th scope="col">Sound</th></tr>' +
        rows;
      $("dec").addEventListener("click", function () {
        $("lat").textContent = INSTAR_RUNES.decode($("runes").textContent);
      });
      gate("liber", "liber", "/emerge/", "Dawn.");
    },

    emerge: function () {
      gate("final", "emerge", undefined, "Welcome to the surface.");
    },

    husk: function () {
      I.mark("husk");
      const P = INSTAR_PAGE56;
      $("wrap").textContent = P.LINES.join("\n");
      $("run").addEventListener("click", function () {
        const r = P.report();
        const onionOk = r.onionHost === P.ONION_V2;
        const alt8 = P.onionFromExtract(r.wrap8x16);
        $("out").textContent = [
          "extract  " + r.extract,
          "bits     160",
          "v2 host  " + r.onionHost,
          "match    " + (onionOk ? "published host" : "MISMATCH"),
          "status   dead since 2021-10 (Tor removed v2)",
          "",
          "leftover 352 bits",
          "key      " + r.gcmKey,
          "nonce    " + r.gcmNonce,
          "shape    AES-256-GCM key||nonce, unverified",
          "",
          "8x16 host " + alt8 + " (ruled out)",
          "4x32 bits " + r.wrap4x32.length * 4 + " (not an onion)",
          "0x0B at   byte " + r.vtIndex,
          "",
          "Next: python3 scripts/page56_lab.py",
        ].join("\n");
      });
    },

    brood: function () {
      I.mark("brood");
    },

    manual: function () {
      const st = I.load();
      const dots = $("dots");
      if (dots) {
        dots.innerHTML = I.ORDER.map(function (id) {
          return '<span class="dot' + (st[id] ? " on" : "") + '"></span>';
        }).join("");
        dots.setAttribute("role", "img");
        dots.setAttribute("aria-label", I.depth() + " of " + I.ORDER.length + " skins shed");
      }
      document.querySelectorAll("article[data-need]").forEach(function (el) {
        if (st[el.getAttribute("data-need")]) return;
        el.classList.add("locked");
        const h = el.querySelector("h2");
        if (h && !h.querySelector(".lock-note")) {
          const note = document.createElement("span");
          note.className = "lock-note";
          note.textContent = "Locked";
          h.appendChild(document.createTextNode(" "));
          h.appendChild(note);
        }
      });
    },
  };

  const page = document.body.getAttribute("data-page") || "";
  I.mountChrome(page === "miss" ? "" : page);
  I.mountFoot();
  if (PAGES[page]) PAGES[page]();
})();
