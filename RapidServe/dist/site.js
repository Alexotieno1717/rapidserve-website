const AREA_GROUPS = [
  ["Castlegar area", [
    ["Castlegar", 10],
    ["Nelson", 88],
    ["Trail", 60],
    ["Rossland", 66],
    ["Montrose", 72],
    ["Genelle", 30],
    ["Rivervale", 48],
    ["Fruitvale", 80],
    ["Park Siding", 92],
    ["Meadows", 100],
    ["Grand Forks", 190],
    ["Paulson", 122],
    ["Christina Lake", 166],
    ["Thrums", 28],
    ["Tarrys", 28],
    ["Crescent Valley", 50],
    ["Passmore", 104],
    ["Slocan Valley", 80],
    ["Slocan", 132],
    ["Vallican", 82],
    ["Beasley", 70],
    ["Salmo", 82],
    ["Greenwood", 286],
    ["Rock Creek", 344],
    ["Creston", 252],
    ["Cranbrook", 458],
    ["Kimberley", 518],
    ["Robson", null],
    ["Ootischenia", null],
    ["Brilliant", null],
    ["Raspberry", null],
    ["Blueberry Creek", null],
    ["Pass Creek", null],
    ["Shoreacres", null],
    ["Glade", null],
    ["South Slocan", null],
    ["Slocan Park", null],
    ["Krestova", null],
    ["Winlaw", null],
    ["Appledale", null],
    ["Warfield", null],
    ["Ymir", null],
    ["New Denver", null],
    ["Silverton", null],
    ["Nakusp", 292],
    ["Kaslo", 226],
  ]],
  ["Kelowna area", [
    ["Kelowna", 10],
    ["West Kelowna", null],
    ["Westbank", null],
    ["Lake Country", null],
    ["Winfield", null],
    ["Oyama", null],
    ["Okanagan Centre", null],
    ["Carr’s Landing", null],
    ["Peachland", null],
    ["Ellison", null],
    ["Joe Rich", null],
    ["Westside Road", null],
  ]],
  ["Vernon area", [
    ["Vernon", null],
    ["Coldstream", null],
    ["Lavington", null],
    ["Armstrong", null],
    ["Spallumcheen", null],
    ["Lumby", null],
    ["Enderby", null],
    ["Cherryville", null],
    ["Grindrod", null],
    ["BX / Silver Star", null],
    ["Swan Lake / Commonage", null],
  ]],
  ["100 Mile House area", [
    ["100 Mile House", null],
    ["103 Mile House", null],
    ["105 Mile House", null],
    ["108 Mile Ranch", null],
    ["Lac La Hache", null],
    ["150 Mile House", null],
    ["Williams Lake", null],
    ["Forest Grove", null],
    ["Canim Lake", null],
    ["Lone Butte", null],
    ["Green Lake", null],
    ["Interlakes", null],
    ["Bridge Lake", null],
    ["70 Mile House", null],
    ["Clinton", null],
    ["Cache Creek", null],
    ["Little Fort", null],
    ["Ashcroft", null],
  ]],
];
const AREAS = AREA_GROUPS.flatMap(([, areas]) => areas);
const money = (n) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(
    n || 0,
  );
const menu = document.querySelector(".menu"),
  nav = document.querySelector(".site-nav");
if (menu && nav) {
  nav.id ||= "primary-navigation";
  menu.type = "button";
  menu.setAttribute("aria-controls", nav.id);
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
}
for (const copyPhone of document.querySelectorAll?.("[data-copy-phone]") ?? []) {
  if (!navigator.clipboard?.writeText) break;
  copyPhone.hidden = false;
  copyPhone.addEventListener("click", async () => {
    const status = document.getElementById(copyPhone.dataset.phoneStatus);
    try {
      await navigator.clipboard.writeText("+12366651088");
      status.textContent = "Number copied. Paste it into Phone or Messages.";
    } catch {
      status.textContent = "Couldn’t copy. Enter +1 (236) 665-1088 manually.";
    }
  });
}


function areaOptions(select, showDistance = true) {
  if (!select) return;
  const existingOther = showDistance && select.querySelector('option[value="Other"]');
  for (const [label, areas] of AREA_GROUPS) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const [name, km] of areas) {
      const option = document.createElement("option");
      option.value = name;
      option.dataset.km = km ?? "";
      option.textContent = !showDistance ? name : km === null
        ? `${name} — mileage to be confirmed`
        : `${name} — about ${km} km round trip`;
      group.append(option);
    }
    if (existingOther) select.insertBefore(group, existingOther);
    else select.append(group);
  }
  if (!select.querySelector('option[value="Other"]')) {
    const other = document.createElement("option");
    other.value = "Other";
    other.textContent = "Other area — request a quote";
    select.append(other);
  }
}
function useAreaDistance(select, distance) {
  distance.value = select.value ? select.selectedOptions[0]?.dataset.km || "" : "";
}
function travelPending(select, distance) {
  return !(Number(distance.value) > 0);
}
function calculate({
  speed,
  distance,
  recipients,
  attempts,
  bw = 0,
  colour = 0,
  proofType = "",
  postage = false,
}) {
  if (!speed) return { subtotal: 0, gst: 0, total: 0, lines: [] };
  const base = 68,
    speedFee = speed === "rush" ? 35 : speed === "urgent" ? 50 : 0,
    recipientFee = Math.max(0, recipients - 1) * 30,
    attemptFee = Math.max(0, attempts) * 30,
    mileage = Math.round(Math.max(0, distance) * 98 * (Math.max(0, attempts) + 1)) / 100,
    printing = Math.max(0, bw) * 0.35 + Math.max(0, colour),
    proofFee = proofType === "aos" ? 35 : proofType === "aoa" ? 45 : 0,
    postageFee = postage ? 5.61 : 0,
    lines = [["First attempt", base]];
  if (speedFee)
    lines.push([
      speed === "rush" ? "Rush first attempt within 24 hours" : "Urgent first attempt within 2–6 hours",
      speedFee,
    ]);
  if (recipientFee) lines.push(["Additional recipients", recipientFee]);
  if (attemptFee) lines.push(["Additional attempts", attemptFee]);
  if (mileage)
    lines.push([
      `${distance} km × ${attempts + 1} trip${attempts ? "s" : ""}`,
      mileage,
    ]);
  if (printing) lines.push(["Printing", printing]);
  if (proofFee)
    lines.push([
      proofType === "aoa"
        ? "AOA — complete attempted-service proof"
        : "AOS or COS — complete successful-service proof",
      proofFee,
    ]);
  if (postageFee) lines.push(["Estimated postage", postageFee]);
  const subtotal = lines.reduce((cents, [, amount]) => cents + Math.round(amount * 100), 0) / 100,
    gst = 0;
  return { subtotal, gst, total: subtotal, lines };
}
function paint(result, prefix, speed, area, distance) {
  const ready = Boolean(speed);
  const pending = ready && travelPending(area, distance);
  document.querySelector(`#${prefix}-estimate-result`).hidden = !ready;
  document.querySelector(`#${prefix}-estimate-prompt`).hidden = ready;
  document.querySelector(`#${prefix}-travel-note`).hidden = !pending;
  document.querySelector(`#${prefix}-total-label`).textContent = pending ? "Estimated cost before mileage" : "Estimated total";
  const lines = document.querySelector(`#${prefix}-lines`);
  if (lines)
    lines.innerHTML = result.lines
      .map(
        ([label, amount]) =>
          `<div><span>${label}</span><strong>${money(amount)}</strong></div>`,
      )
      .join("");
  document.querySelector(`#${prefix}-total`).textContent = ready ? money(result.total) : "";
  return { ready, pending };
}
const calcArea = document.querySelector("#calc-area");
const calcDistance = document.querySelector("#calc-distance");
const calcSpeed = document.querySelector("#calc-speed");
function applyQuoteOptions(params, target) {
  if (params.get("estimate") !== "1" || params.get("type") !== "process") return;
  const speed = new Map([["0", "standard"], ["35", "rush"], ["50", "urgent"]]).get(params.get("speed"));
  if (speed) target.speed.value = speed;
  for (const [key, min, max] of [["recipients", 1, 20], ["attempts", 0, 20], ["bw", 0, 100000], ["colour", 0, 100000]]) {
    const value = params.get(key);
    if (value && /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max)
      target[key].value = value;
  }
  const distance = params.get("distance");
  if (distance === "" || (distance && /^\d+(?:\.\d+)?$/.test(distance) && Number.isFinite(Number(distance))))
    target.distance.value = distance;
  const proof = params.get("proof");
  if (["", "aos", "aoa"].includes(proof)) target.proof.value = proof;
  target.postage.checked = params.get("postage") === "yes";
  if (target.postage.type === "hidden")
    target.postage.value = target.postage.checked ? "yes" : "";
}
if (calcArea) {
  const estimator = document.querySelector("#estimator");
  const openLinkedEstimator = () => {
    if (location.hash === "#estimator") estimator.open = true;
  };
  openLinkedEstimator();
  window.addEventListener("hashchange", openLinkedEstimator);
  areaOptions(calcArea);
  const quick = () => {
    const v = calcSpeed.value,
      speed =
        v === ""
          ? ""
          : v === "35"
            ? "rush"
            : v === "50"
              ? "urgent"
              : "standard";
    paint(
      calculate({
        speed,
        distance: Number(calcDistance.value) || 0,
        recipients:
          Number(document.querySelector("#calc-recipients").value) || 0,
        attempts: Number(document.querySelector("#calc-attempts").value) || 0,
        bw: Number(document.querySelector("#calc-bw").value) || 0,
        colour: Number(document.querySelector("#calc-colour").value) || 0,
        proofType: document.querySelector("#calc-proof").value,
        postage: document.querySelector("#calc-postage").checked,
      }),
      "calc",
      speed,
      calcArea,
      calcDistance,
    );
  };
  calcArea.addEventListener("change", () => {
    useAreaDistance(calcArea, calcDistance);
    if (calcArea.value && !calcSpeed.value) calcSpeed.value = "0";
    quick();
  });
  document
    .querySelectorAll("#quick-calculator input,#quick-calculator select")
    .forEach((el) => {
      el.addEventListener("input", quick);
      el.addEventListener("change", quick);
    });
  quick();
}
const documentSelections = new WeakMap();
function setupDocumentPicker(form) {
  const input = form.querySelector('input[type="file"][name="documents"]');
  if (!input) return () => "";
  const zone = input.closest(".dropzone"), list = form.querySelector(".file-list");
  const mb = 1024 * 1024;
  let files = [];
  documentSelections.set(form, () => files);
  function showFiles() {
    const items = files.map((file, index) => {
      const item = document.createElement("li");
      const filename = document.createElement("span");
      filename.textContent = `${file.name} · ${(file.size / mb).toFixed(2)} MB`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "file-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${file.name}`);
      remove.addEventListener("click", () => {
        files.splice(index, 1);
        showFiles();
        const buttons = list.querySelectorAll(".file-remove");
        (buttons[Math.min(index, buttons.length - 1)] || input).focus();
      });
      item.append(filename, remove);
      return item;
    });
    list.replaceChildren(...items);
  }
  function addFiles(incoming) {
    files.push(...incoming);
    input.value = "";
    showFiles();
  }
  input.addEventListener("change", () => addFiles(Array.from(input.files)));
  form.addEventListener("reset", () => {
    files = [];
    showFiles();
  });
  zone.addEventListener("dragover", (event) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    zone.classList.add("dragover");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
  zone.addEventListener("drop", (event) => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    zone.classList.remove("dragover");
    addFiles(Array.from(event.dataTransfer.files));
  });
  return () => {
    if (files.length > 10 || files.reduce((total, file) => total + file.size, 0) > 25 * mb)
      return "Upload up to 10 files and 25 MB total.";
    if (files.some((file) => !file.size || file.size > 15 * mb))
      return "Each file must be non-empty and no larger than 15 MB.";
    if (files.some((file) => !/\.(pdf|docx?|jpe?g|png|tiff?)$/i.test(file.name)))
      return "Upload PDF, Word, JPEG, PNG or TIFF files only.";
    return "";
  };
}
function uploadNotice(count) {
  return count ? ` ${count} ${count === 1 ? "document was" : "documents were"} uploaded to our private request inbox.` : "";
}
function showMissingFields(form, statusId) {
  form.addEventListener("invalid", (event) => {
    const status = document.querySelector(statusId);
    const field = event.target;
    const details = field.closest("details");
    if (details) details.open = true;
    const label = Array.from(field.labels?.[0]?.childNodes || [])
      .filter((node) => node.nodeType === 3).map((node) => node.textContent)
      .join(" ").replace(/\s+/g, " ").trim();
    status.className = "form-status error";
    status.textContent = field.name === "speed"
      ? "Please choose a requested speed."
      : label ? `${label}: ${field.validationMessage}` : field.validationMessage;
  }, true);
}
function requestBody(form) {
  const data = new FormData(form);
  const selected = documentSelections.get(form);
  if (selected) {
    data.delete("documents");
    for (const file of selected()) data.append("documents", file, file.name);
  }
  const attachments = data.getAll("documents").filter((file) => typeof file !== "string" && file.size > 0);
  if (attachments.length) return data;
  data.delete("documents");
  return new URLSearchParams(data);
}
const form = document.querySelector("#request-form");
if (form) {
  const validateDocuments = setupDocumentPicker(form);
  showMissingFields(form, "#form-status");
  const type = document.querySelector("#request-type"),
    processFields = document.querySelector("#process-fields"),
    otherFields = document.querySelector("#other-service-fields"),
    courierAddresses = document.querySelector("#courier-addresses"),
    clientType = document.querySelector("#request-client-type"),
    companyRow = document.querySelector("#request-company-row"),
    company = form.elements.company,
    attachedEstimate = document.querySelector("#attached-estimate"),
    documentFields = document.querySelector("#request-documents"),
    submitRow = document.querySelector("#request-submit-row"),
    submitButton = document.querySelector("#submit-request"),
    locationField = document.querySelector("#other-location"),
    params = new URLSearchParams(location.search);
  let submitting = false;
  const linkedType = params.get("type");
  if (["process", "filing", "courier", "admin"].includes(linkedType))
    type.value = linkedType;
  else if (params.has("area"))
    type.value = "process";
  if (["filing", "courier", "admin"].includes(type.value) && params.get("service"))
    document.querySelector("#other-service-details").value = params.get("service").slice(0, 200);
  function selectType() {
    const selected = Boolean(type.value);
    const process = type.value === "process";
    processFields.disabled = processFields.hidden = !process;
    otherFields.disabled = otherFields.hidden = !selected || process;
    submitRow.hidden = !selected;
    submitButton.disabled = !selected || submitting;
    documentFields.disabled = documentFields.hidden = !selected;
    locationField.disabled = document.querySelector("#other-location-row").hidden = type.value !== "filing";
    courierAddresses.disabled = courierAddresses.hidden = type.value !== "courier";
    if (!submitting) document.querySelector("#form-status").textContent = "";
  }
  type.addEventListener("change", selectType);
  function selectClientType() {
    const organization = clientType.value === "Organization";
    companyRow.hidden = company.disabled = !organization;
    company.required = organization;
  }
  clientType.addEventListener("change", selectClientType);
  selectClientType();
  selectType();
  const quoteTown = AREAS.find(([name]) => name === params.get("area"));
  const quoteSelected = type.value === "process" && params.get("estimate") === "1" &&
    (quoteTown || params.get("area") === "Other");
  if (quoteSelected) {
    attachedEstimate.disabled = false;
    const fields = form.elements;
    fields.area.value = params.get("area");
    fields.distance.value = quoteTown?.[1] ?? "";
    applyQuoteOptions(params, fields);
    const updateAttachedEstimate = () => {
      const result = calculate({
        speed: fields.speed.value,
        distance: Number(fields.distance.value) || 0,
        recipients: Number(fields.recipients.value),
        attempts: Number(fields.attempts.value),
        bw: Number(fields.bw.value),
        colour: Number(fields.colour.value),
        proofType: fields.proof.value,
        postage: fields.postage.value === "yes",
      });
      const pending = !(Number(fields.distance.value) > 0);
      fields.estimatedSubtotal.value = result.subtotal.toFixed(2);
      fields.estimatedTotal.value = pending ? `${money(result.total)} before mileage` : result.total.toFixed(2);
      fields.estimateLines.value = result.lines.map(([label, value]) => `${label}: ${money(value)}`).join("\n");
    };
    fields.speed.addEventListener("change", updateAttachedEstimate);
    updateAttachedEstimate();
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return;
    const status = document.querySelector("#form-status");
    status.className = "form-status";
    status.textContent = "";
    const blank = Array.from(form.elements).find((field) =>
      field.willValidate && field.required && typeof field.value === "string" && !field.value.trim(),
    );
    if (blank) {
      blank.setCustomValidity("Please enter a value.");
      blank.reportValidity();
      blank.setCustomValidity("");
      return;
    }
    const fileError = validateDocuments();
    if (fileError) {
      status.className = "form-status error";
      status.textContent = fileError;
      return;
    }
    const body = requestBody(form);
    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = body instanceof FormData ? "Uploading…" : "Submitting…";
    status.textContent = "Please wait for confirmation before closing this page.";
    try {
      const response = await fetch("/api/request", {
          method: "POST",
          body,
        }),
        data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "The request could not be submitted.");
      form.hidden = true;
      const success = document.querySelector("#success-panel");
      success.hidden = false;
      document.querySelector("#success-message").textContent =
        `Reference ${data.reference}.${uploadNotice(data.uploaded)} Keep this number for your records. We will review the request and contact you at the email or phone number provided.`;
      success.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      status.className = "form-status error";
      status.textContent = error.message;
      submitting = false;
      submitButton.disabled = !type.value;
      submitButton.textContent = "Submit request securely";
    }
  });
}
const adminForm = document.querySelector("#admin-contact-form");
if (adminForm) {
  const requestedService = new URLSearchParams(location.search).get("service");
  if (requestedService) {
    const matching = [...adminForm.querySelectorAll('[name="support"]')].find(
      (input) => input.value.toLowerCase() === requestedService.toLowerCase(),
    );
    if (matching) matching.checked = true;
  }
  adminForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.querySelector("#admin-form-status"),
      button = document.querySelector("#submit-admin-inquiry");
    status.className = "form-status";
    status.textContent = "";
    const requiredFields = [
        "clientType",
        "firstName",
        "lastName",
        "email",
        "details",
      ],
      missing = requiredFields.find(
        (name) => !String(adminForm.elements[name].value || "").trim(),
      );
    if (missing) {
      const labels = {
        clientType: "who you are",
        firstName: "first name",
        lastName: "last name",
        email: "email address",
        details: "request details",
      };
      status.className = "form-status error";
      status.textContent = `Please complete ${labels[missing]} before submitting.`;
      adminForm.elements[missing].focus();
      return;
    }
    if (!adminForm.elements.email.checkValidity()) {
      status.className = "form-status error";
      status.textContent =
        "Please enter a valid email address before submitting.";
      adminForm.elements.email.focus();
      return;
    }
    if (!adminForm.querySelector('[name="support"]:checked')) {
      status.className = "form-status error";
      status.textContent =
        "Please select at least one type of support before submitting.";
      adminForm.querySelector('[name="support"]').focus();
      return;
    }
    button.disabled = true;
    button.textContent = "Submitting…";
    try {
      const response = await fetch("/api/admin-inquiry", {
          method: "POST",
          body: new URLSearchParams(new FormData(adminForm)),
        }),
        data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "The enquiry could not be submitted.");
      adminForm.hidden = true;
      const success = document.querySelector("#admin-success-panel");
      success.hidden = false;
      document.querySelector("#admin-success-message").textContent =
        `Reference ${data.reference}. Keep this number for your records. We will reply using the email or phone number you provided.`;
      success.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      status.className = "form-status error";
      status.textContent = error.message;
      button.disabled = false;
      button.textContent = "Submit administrative enquiry";
    }
  });
}
const contactForm = document.querySelector("#contact-message-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = contactForm.querySelector('button[type="submit"]');
    const status = document.querySelector("#contact-message-status");
    const fallback = "Your message wasn’t sent. Please try again or email us directly.";
    status.className = "form-status";
    status.textContent = "Sending…";
    button.disabled = true;
    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new URLSearchParams(new FormData(contactForm)),
      });
      const result = await response.json();
      if (response.ok && result.sent) {
        contactForm.reset();
        status.textContent = result.reference
          ? `Message received. Your reference is ${result.reference}. We’ll reply to the email address you provided.`
          : "Message received.";
      } else {
        status.className = "form-status error";
        status.textContent = result.error || fallback;
      }
    } catch {
      status.className = "form-status error";
      status.textContent = fallback;
    } finally {
      button.disabled = false;
    }
  });
}
const expressForm = document.querySelector("#express-request-form");
if (expressForm) {
  const validateDocuments = setupDocumentPicker(expressForm);
  showMissingFields(expressForm, "#express-form-status");
  areaOptions(document.querySelector("#express-area"), false);
  expressForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#express-form-status"),
      button = document.querySelector("#submit-express-request"),
      requiredFields = [
        "clientType",
        "firstName",
        "lastName",
        "email",
        "recipientLast",
        "serviceAddress",
        "city",
        "documentDescription",
      ],
      missing = requiredFields.find(
        (name) => !String(expressForm.elements[name].value || "").trim(),
      );
    status.className = "form-status";
    status.textContent = "";
    if (missing) {
      status.className = "form-status error";
      status.textContent =
        "Please complete the highlighted required field before submitting.";
      expressForm.elements[missing].focus();
      return;
    }
    if (!expressForm.reportValidity()) return;
    const fileError = validateDocuments();
    if (fileError) {
      status.className = "form-status error";
      status.textContent = fileError;
      return;
    }
    button.disabled = true;
    button.textContent = "Submitting…";
    try {
      const response = await fetch("/api/request", {
          method: "POST",
          body: requestBody(expressForm),
        }),
        data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "The request could not be submitted.");
      expressForm.hidden = true;
      const success = document.querySelector("#express-success-panel");
      success.hidden = false;
      document.querySelector("#express-success-message").textContent =
        `Reference ${data.reference}.${uploadNotice(data.uploaded)} We received your request and will contact you about next steps.`;
      success.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      status.className = "form-status error";
      status.textContent = error.message;
      button.disabled = false;
      button.textContent = "Submit express request";
    }
  });
}
