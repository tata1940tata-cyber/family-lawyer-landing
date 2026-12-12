(function () {
  "use strict";

  document.documentElement.classList.add("js");

  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileCta = document.getElementById("mobile-cta");

  /* ---------- Header ---------- */
  const onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mobileMenu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (mobileCta) mobileCta.classList.toggle("is-hidden", open);
  }

  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        burger.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- FAQ: one answer at a time ---------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Hide sticky CTA over the form ---------- */
  const contactSection = document.getElementById("contact");
  if (contactSection && mobileCta && "IntersectionObserver" in window) {
    const ctaObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          mobileCta.classList.toggle("is-hidden", entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );
    ctaObserver.observe(contactSection);
  }

  /* ---------- Embedded forms: Google Forms / Yandex Forms ---------- */
  const mount = document.getElementById("yandex-form-mount");
  const slot = document.getElementById("yandex-form-slot");
  const nativeForm = document.getElementById("lead-form");
  if (mount && slot) {
    const googleSrc = (mount.getAttribute("data-google-form") || "").trim();
    const yandexSrc = (mount.getAttribute("data-yandex-form") || "").trim();
    let embedSrc = googleSrc || yandexSrc;

    if (embedSrc) {
      if (googleSrc) {
        try {
          const embedUrl = new URL(googleSrc);
          embedUrl.searchParams.set("embedded", "true");
          embedSrc = embedUrl.toString();
        } catch (error) {
          /* оставляем ссылку как есть */
        }
      }

      const iframe = document.createElement("iframe");
      iframe.src = embedSrc;
      iframe.title = googleSrc ? "Форма заявки Google" : "Форма заявки на консультацию";
      iframe.loading = "lazy";
      iframe.setAttribute(
        "allow",
        "clipboard-write; encrypted-media; geolocation; microphone; camera"
      );
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      slot.appendChild(iframe);
      slot.hidden = false;
      if (nativeForm) nativeForm.hidden = true;
      const note = mount.querySelector(".form-note");
      if (note) note.hidden = true;

      if (yandexSrc && !googleSrc) {
        window.addEventListener("message", function (event) {
          if (!event.origin || event.origin.indexOf("yandex") === -1) return;
          const data = event.data;
          let height = 0;
          if (typeof data === "number") height = data;
          if (data && typeof data === "object") {
            height = data.height || (data.data && data.data.height) || 0;
          }
          if (height && height > 300 && height < 4000) {
            iframe.style.height = height + "px";
            iframe.style.minHeight = height + "px";
          }
        });
      }
    }
  }

  /* ---------- Phone mask ---------- */
  const phoneInput = document.getElementById("phone");

  function formatPhone(value) {
    let digits = (value || "").replace(/\D/g, "");
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (digits && !digits.startsWith("7")) digits = "7" + digits;
    digits = digits.slice(0, 11);
    if (!digits) return "";
    let out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length >= 5) out += ") " + digits.slice(4, 7);
    if (digits.length >= 8) out += "-" + digits.slice(7, 9);
    if (digits.length >= 10) out += "-" + digits.slice(9, 11);
    return out;
  }

  if (phoneInput) {
    phoneInput.addEventListener("focus", function () {
      if (!phoneInput.value) phoneInput.value = "+7 (";
    });
    phoneInput.addEventListener("input", function () {
      phoneInput.value = formatPhone(phoneInput.value);
    });
    phoneInput.addEventListener("blur", function () {
      if (phoneInput.value === "+7 (") phoneInput.value = "";
    });
  }

  /* ---------- Lead form ---------- */
  const form = document.getElementById("lead-form");
  if (form) {
    const nameInput = document.getElementById("name");
    const topicSelect = document.getElementById("topic");
    const consentInput = document.getElementById("consent");
    const honeypotInput = document.getElementById("website");
    const success = document.getElementById("form-success");
    const successTitle = document.getElementById("success-title");
    const successText = document.getElementById("success-text");
    const copyButton = document.getElementById("copy-request");
    const submitButton = form.querySelector('button[type="submit"]');
    const formNote = document.getElementById("form-note");
    const email = form.getAttribute("data-email") || "hello@kovaleva-law.ru";
    const googleScriptUrl = (form.getAttribute("data-google-script") || "").trim();
    let lastRequestText = "";

    if (googleScriptUrl && formNote) {
      formNote.textContent =
        "Заявка отправляется на защищённый сервер и сохраняется в Google Таблице. Данные не публикуются.";
    }

    function setError(field, message) {
      const error = document.getElementById(field.id + "-error");
      if (error) error.textContent = message || "";
      field.classList.toggle("is-invalid", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validate() {
      let valid = true;
      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        setError(nameInput, "Пожалуйста, укажите имя");
        valid = false;
      } else {
        setError(nameInput, "");
      }

      const digits = phoneInput.value.replace(/\D/g, "");
      if (digits.length !== 11) {
        setError(phoneInput, "Введите номер телефона полностью");
        valid = false;
      } else {
        setError(phoneInput, "");
      }

      if (!topicSelect.value) {
        setError(topicSelect, "Выберите тему обращения");
        valid = false;
      } else {
        setError(topicSelect, "");
      }

      const consentError = document.getElementById("consent-error");
      if (!consentInput.checked) {
        consentError.textContent = "Без согласия мы не можем принять заявку";
        consentInput.setAttribute("aria-invalid", "true");
        valid = false;
      } else {
        consentError.textContent = "";
        consentInput.setAttribute("aria-invalid", "false");
      }

      return valid;
    }

    function showSuccess(mode) {
      form.hidden = true;
      const formHead = document.querySelector(".form-head");
      if (formHead) formHead.hidden = true;

      if (successTitle) {
        successTitle.textContent = mode === "google" ? "Заявка отправлена" : "Заявка готова";
      }
      if (successText) {
        successText.textContent =
          mode === "google"
            ? "Спасибо! Заявка сохранена. Я свяжусь с вами в течение рабочего дня."
            : "Мы открыли почтовое приложение с текстом заявки. Отправьте письмо — и я свяжусь с вами в течение рабочего дня.";
      }
      if (copyButton) copyButton.hidden = mode === "google";

      if (success) {
        success.hidden = false;
        success.focus({ preventScroll: true });
      }
    }

    function submitToGoogle(payload) {
      if (!window.fetch) return Promise.reject(new Error("fetch is unavailable"));

      const body = new URLSearchParams();
      Object.keys(payload).forEach(function (key) {
        body.append(key, payload[key]);
      });

      const controller = "AbortController" in window ? new AbortController() : null;
      const timer = controller
        ? window.setTimeout(function () {
            controller.abort();
          }, 12000)
        : null;

      return fetch(googleScriptUrl, {
        method: "POST",
        mode: "no-cors",
        body: body,
        signal: controller ? controller.signal : undefined
      }).then(
        function (response) {
          if (timer) window.clearTimeout(timer);
          return response;
        },
        function (error) {
          if (timer) window.clearTimeout(timer);
          throw error;
        }
      );
    }

    [nameInput, phoneInput, topicSelect].forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.classList.contains("is-invalid")) {
          setError(field, "");
        }
      });
      field.addEventListener("change", function () {
        if (field.classList.contains("is-invalid")) {
          setError(field, "");
        }
      });
    });

    consentInput.addEventListener("change", function () {
      if (consentInput.checked) {
        document.getElementById("consent-error").textContent = "";
        consentInput.setAttribute("aria-invalid", "false");
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validate()) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const topic = topicSelect.value;

      lastRequestText =
        "Заявка на консультацию с сайта\n\n" +
        "Имя: " +
        name +
        "\nТелефон: " +
        phone +
        "\nТема: " +
        topic +
        "\n\nСогласие на обработку персональных данных: да";

      if (honeypotInput && honeypotInput.value.trim()) {
        showSuccess("google");
        return;
      }

      const subject = encodeURIComponent("Заявка на консультацию: " + topic);
      const body = encodeURIComponent(lastRequestText);
      const mailto = "mailto:" + email + "?subject=" + subject + "&body=" + body;

      if (googleScriptUrl) {
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "Отправляем…";
        }

        submitToGoogle({
          name: name,
          phone: phone,
          topic: topic,
          consent: "yes",
          website: honeypotInput ? honeypotInput.value : "",
          source: "landing",
          page: window.location.href,
          referrer: document.referrer || "",
          ts: new Date().toISOString()
        })
          .then(function () {
            showSuccess("google");
          })
          .catch(function () {
            showSuccess("mailto");
            window.location.href = mailto;
          });
        return;
      }

      showSuccess("mailto");
      window.location.href = mailto;
    });

    if (copyButton) {
      copyButton.addEventListener("click", function () {
        if (!lastRequestText) return;
        const done = function () {
          const original = copyButton.textContent;
          copyButton.textContent = "Скопировано";
          window.setTimeout(function () {
            copyButton.textContent = original;
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastRequestText).then(done).catch(function () {
            fallbackCopy(lastRequestText, done);
          });
        } else {
          fallbackCopy(lastRequestText, done);
        }
      });
    }

    function fallbackCopy(text, done) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        done();
      } catch (error) {
        /* no-op */
      }
      document.body.removeChild(area);
    }
  }
})();
