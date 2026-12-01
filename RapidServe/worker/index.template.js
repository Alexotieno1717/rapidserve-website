const CONTENT_TYPES = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  png: "image/png",
};
const OWNER_EMAILS = new Set([
  "parsiesmith@gmail.com",
  "andurupatricia@gmail.com",
]);
const UPLOAD_TYPES = {
  pdf: "application/pdf", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", tif: "image/tiff", tiff: "image/tiff",
};
const MB = 1024 * 1024;
const REQUEST_LIMIT = 26 * MB;
const SERVICE_TYPES = {
  process: "Process serving",
  filing: "Court filing or registry run",
  courier: "Document pickup or delivery",
  admin: "Administrative or document support",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>'"]/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        char
      ],
  );
const safeName = (name) =>
  String(name || "document")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100) || "document";
const ref = () => {
  const d = new Date(),
    stamp = d.toISOString().slice(0, 10).replaceAll("-", ""),
    rand = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `RS-${stamp}-${rand}`;
};
function formReceived(request, reference, payload, returnPath, heading) {
  if (!request.headers.get("accept")?.includes("text/html")) return json({ ...payload, reference });
  return new Response(adminShell(`<h1>${heading}</h1><p>Your reference is ${reference}.</p><p><a href="${returnPath}">Return to RapidServe</a></p>`), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
function notifyRecipients(env) {
  return (env.NOTIFY_EMAIL || "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}
async function notifyOwner(env, reference, requestType) {
  const recipients = notifyRecipients(env);
  if (!env.RESEND_API_KEY || !recipients.length) return;
  const inboxUrl =
    env.ADMIN_INBOX_URL ||
    "https://rapidserve-legal-support.growntulip1.chatgpt.site/admin";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM || "RapidServe Website <onboarding@resend.dev>",
        to: recipients,
        subject: `New RapidServe ${requestType}: ${reference}`,
        text: `A new ${requestType} was submitted to RapidServe.\n\nReference: ${reference}\n\nOpen the protected Owner Inbox to review it:\n${inboxUrl}\n\nDocuments are not attached to this email and remain in the secure website inbox.`,
      }),
    });
    if (!response.ok)
      console.error("Owner notification was rejected", response.status);
  } catch (error) {
    console.error("Owner notification could not be sent", error);
  }
}
async function sendContactMessage(request, env) {
  const unavailable = () => json({
    error: "Your message wasn’t sent. Please try again or email us directly.",
  }, 503);
  if (!env.BUCKET) return unavailable();
  if (!isTextForm(request)) return noUploads();
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "Please send your message from the RapidServe contact page." }, 403);
  }
  let form;
  try {
    if (Number(request.headers.get("content-length")) > 32768) {
      return json({ error: "Please shorten your message." }, 413);
    }
    const body = await request.text();
    if (body.length > 32768) return json({ error: "Please shorten your message." }, 413);
    form = new URLSearchParams(body);
  } catch {
    return json({ error: "The message could not be read. Please try again." }, 400);
  }
  if (form.get("website")) return json({ sent: true });
  const get = (key) => (form.get(key) || "").trim();
  const [name, email, phone, message] = ["name", "email", "phone", "message"].map(get);
  if (!name || name.length > 120 || email.length > 254 ||
      !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email) ||
      phone.length > 40 || !message || message.length > 2500) {
    return json({ error: "Please enter your name, a valid email address and a message of up to 2,500 characters." }, 400);
  }
  const reference = ref(),
    createdAt = new Date().toISOString();
  try {
    await env.BUCKET.put(`messages/${reference}/message.json`,
      JSON.stringify({ reference, createdAt, name, email, phone, message }),
      { httpMetadata: { contentType: "application/json" } });
  } catch {
    console.error("Contact message could not be saved", reference);
    return unavailable();
  }
  const received = () => formReceived(request, reference, { sent: true }, "/contact.html", "Message received");
  const recipients = notifyRecipients(env);
  if (!env.CONTACT_RESEND_API_KEY || !recipients.length) return received();
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.CONTACT_RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM || "RapidServe Website <onboarding@resend.dev>",
        to: recipients,
        reply_to: email,
        subject: `New RapidServe website message: ${reference}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("Contact message rejected by email provider", response.status);
  } catch {
    console.error("Contact email provider unavailable");
  }
  return received();
}
function serveAsset(path) {
  let name = path === "/" ? "index.html" : path.replace(/^\//, "");
  if (!ASSETS[name]) return null;
  const ext = name.split(".").pop();
  const body = ext === "png" ? Uint8Array.from(atob(ASSETS[name]), (char) => char.charCodeAt(0)) : ASSETS[name];
  return new Response(body, {
    headers: {
      "content-type": CONTENT_TYPES[ext] || "text/plain; charset=utf-8",
      "cache-control":
        ext === "html" || ext === "js" || ext === "css"
          ? "no-cache"
          : "public, max-age=3600",
      "x-content-type-options": "nosniff",
      "content-security-policy":
        "default-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    },
  });
}
async function submit(request, env) {
  const contentType = request.headers.get("content-type") || "";
  if (!isTextForm(request) && contentType.split(";")[0].trim().toLowerCase() !== "multipart/form-data")
    return json({ error: "Please submit from the RapidServe request form." }, 415);
  if (!env.BUCKET)
    return json(
      { error: "The request inbox is temporarily unavailable." },
      503,
    );
  const tooLarge = () => json({ error: "The request is too large. Upload no more than 25 MB total." }, 413);
  if (Number(request.headers.get("content-length")) > REQUEST_LIMIT) return tooLarge();
  let form, bytes = 0;
  try {
    const reader = request.body?.getReader();
    const stream = reader ? new ReadableStream({
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        bytes += value.byteLength;
        if (bytes > REQUEST_LIMIT) {
          controller.error(new Error("Request too large"));
          await reader.cancel();
          return;
        }
        controller.enqueue(value);
      },
      cancel: (reason) => reader.cancel(reason),
    }) : null;
    form = await new Response(stream, { headers: { "content-type": contentType } }).formData();
  } catch {
    if (bytes > REQUEST_LIMIT) return tooLarge();
    return json(
      { error: "The form could not be read. Please try again." },
      400,
    );
  }
  const serviceType = form.get("requestType");
  if (!Object.hasOwn(SERVICE_TYPES, serviceType))
    return json({ error: "Choose the service you need." }, 400);
  const clientType = form.get("clientType");
  if (!["Individual", "Organization"].includes(clientType))
    return json({ error: "Choose Individual or Organization, firm or business." }, 400);
  const company = form.get("company");
  if (clientType === "Organization" &&
      (typeof company !== "string" || !company.trim() || company.trim().length > 200))
    return json({ error: "Enter your organization, firm or business name (up to 200 characters)." }, 400);
  const required = {
    clientName: "your name", email: "your email address", phone: "your phone number",
    ...(serviceType !== "process" ? { instructions: "the service details" } : {}),
    ...(serviceType === "filing" ? { city: "the courthouse or registry" } : {}),
    ...(serviceType === "courier" ? { pickupAddress: "the pickup address", deliveryAddress: "the delivery address" } : {}),
    ...(serviceType === "process" ? {
      speed: "the requested speed",
      documentDescription: "what needs to be served", recipientLast: "the recipient name",
      serviceAddress: "the recipient's service address",
    } : {}),
  };
  for (const [field, label] of Object.entries(required)) {
    const value = form.get(field);
    if (typeof value !== "string" || !value.trim())
      return json({ error: `Please provide ${label}.` }, 400);
  }
  const name = form.get("clientName").trim();
  if (serviceType === "courier" && ["pickupAddress", "deliveryAddress"].some((key) => form.get(key).trim().length > 500))
    return json({ error: "Keep each courier address to 500 characters or fewer." }, 400);
  const mailingAddress = form.get("clientAddress");
  if (name.length > 200 || form.get("phone").trim().length > 40 ||
      (typeof mailingAddress === "string" && mailingAddress.trim().length > 500))
    return json({ error: "Please shorten your name, phone number or mailing address." }, 400);
  if (serviceType === "process" && !["standard", "rush", "urgent"].includes(form.get("speed")))
    return json({ error: "Choose a requested speed." }, 400);
  const noDeadline = form.get("noDeadline") === "yes";
  const deadline = form.get("deadline");
  const date = typeof deadline === "string" && /^\d{4}-\d{2}-\d{2}$/.test(deadline)
    ? new Date(deadline) : null;
  if (deadline && (noDeadline || !date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== deadline))
    return json({ error: "Enter a valid requested deadline." }, 400);
  if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(form.get("email").trim()))
    return json({ error: "Please enter a valid email address." }, 400);
  const files = [...form.entries()].filter(([, value]) => typeof value !== "string")
    .filter(([name, value]) => !(name === "documents" && !value.name && !value.size));
  if (files.length > 10 || files.reduce((sum, [, file]) => sum + file.size, 0) > 25 * MB)
    return json({ error: "Upload up to 10 files and 25 MB total." }, 400);
  for (const [field, file] of files) {
    const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1].toLowerCase();
    if (field !== "documents" || !Object.hasOwn(UPLOAD_TYPES, ext) ||
        (file.type && file.type !== "application/octet-stream" && file.type !== UPLOAD_TYPES[ext]))
      return json({ error: "Upload PDF, Word, JPEG, PNG or TIFF files only." }, 400);
    if (!file.size || file.size > 15 * MB)
      return json({ error: "Each file must be non-empty and no larger than 15 MB." }, 400);
  }
  const reference = ref(),
    createdAt = new Date().toISOString();
  const fields = {};
  for (const [key, value] of form.entries()) {
    if (key !== "documents" && typeof value === "string")
      fields[key] = value.slice(0, 10000);
  }
  const record = {
    reference,
    createdAt,
    status: "New",
    serviceType,
    client: {
      type: fields.clientType || "",
      company: clientType === "Individual" ? "" : (fields.company || "").trim(),
      name,
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      mailingAddress: (fields.clientAddress || "").replace(/\r\n/g, "\n").trim().slice(0, 500),
    },
    service: {
      speed: fields.speed,
      area: fields.area,
      distance: fields.distance,
      recipients: fields.recipients,
      attempts: fields.attempts,
      printing: serviceType === "process" ? { blackAndWhite: fields.bw || "0", colour: fields.colour || "0" } : undefined,
      proofType: fields.proof || "none",
      postage: fields.postage === "yes",
      documentDescription: fields.documentDescription,
      deadline: noDeadline ? "No deadline" : deadline,
    },
    courier: serviceType === "courier" ? {
      pickupAddress: fields.pickupAddress.trim(),
      deliveryAddress: fields.deliveryAddress.trim(),
    } : undefined,
    recipient: {
      firstName: fields.recipientFirst || "",
      lastName: fields.recipientLast,
      address: fields.serviceAddress,
      city: fields.city,
      province: fields.province || "BC",
      postalCode: fields.postalCode || "",
      instructions: (fields.instructions || "").trim(),
      description: fields.description || "",
    },
    estimate: {
      lines: fields.estimateLines || "",
      subtotal: fields.estimatedSubtotal || "0.00",
      gst: fields.estimatedGst || "0.00",
      total: fields.estimatedTotal || "0.00",
    },
    files: [],
  };
  const storedKeys = [];
  try {
    for (const [, file] of files) {
      const name = safeName(file.name);
      const key = `submissions/${reference}/files/${record.files.length + 1}-${name}`;
      await env.BUCKET.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: "application/octet-stream", contentDisposition: `attachment; filename="${name}"` },
      });
      storedKeys.push(key);
      record.files.push({ name: file.name.slice(0, 255), key, size: file.size });
    }
    await env.BUCKET.put(
      `submissions/${reference}/submission.json`,
      JSON.stringify(record),
      {
        httpMetadata: { contentType: "application/json" },
        customMetadata: { reference, createdAt },
      },
    );
  } catch {
    if (storedKeys.length) {
      try { await env.BUCKET.delete(storedKeys); } catch { console.error("Upload cleanup failed", reference); }
    }
    return json({ error: "The request could not be saved. Please try again." }, 503);
  }
  await notifyOwner(env, reference, `${SERVICE_TYPES[serviceType].toLowerCase()} request`);
  return formReceived(request, reference, { ok: true, uploaded: record.files.length }, "/request.html", "Service request received");
}
function isTextForm(request) {
  return (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase() === "application/x-www-form-urlencoded";
}
function noUploads() {
  return json({ error: "This form accepts text only. Use the service request form to upload documents." }, 415);
}
async function submitAdminInquiry(request, env) {
  if (!isTextForm(request)) return noUploads();
  if (!env.BUCKET)
    return json(
      { error: "The request inbox is temporarily unavailable." },
      503,
    );
  let form;
  try {
    form = await request.formData();
  } catch {
    return json(
      { error: "The form could not be read. Please try again." },
      400,
    );
  }
  if (String(form.get("website") || "").trim()) return json({ ok: true });
  const required = ["clientType", "firstName", "lastName", "email", "details"];
  for (const field of required) {
    if (!String(form.get(field) || "").trim())
      return json({ error: `Please complete ${field}.` }, 400);
  }
  const reference = ref().replace("RS-", "RA-"),
    createdAt = new Date().toISOString(),
    support = form
      .getAll("support")
      .map((value) => String(value).slice(0, 200))
      .filter(Boolean),
    record = {
      kind: "Administrative support enquiry",
      reference,
      createdAt,
      status: "New",
      client: {
        type: String(form.get("clientType") || "").slice(0, 200),
        company: String(form.get("company") || "").slice(0, 500),
        firstName: String(form.get("firstName") || "").slice(0, 200),
        lastName: String(form.get("lastName") || "").slice(0, 200),
        email: String(form.get("email") || "").slice(0, 500),
        phone: String(form.get("phone") || "").slice(0, 200),
      },
      inquiry: {
        support: support.length ? support : ["General administrative support"],
        timeline: String(form.get("timeline") || "").slice(0, 200),
        details: String(form.get("details") || "").slice(0, 10000),
      },
    };
  try { await env.BUCKET.put(
    `inquiries/${reference}/inquiry.json`,
    JSON.stringify(record),
    {
      httpMetadata: { contentType: "application/json" },
      customMetadata: { reference, createdAt },
    },
  ); } catch {
    return json({ error: "The enquiry could not be saved. Please try again or contact us directly." }, 503);
  }
  await notifyOwner(env, reference, "administrative support enquiry");
  return formReceived(request, reference, { ok: true }, "/admin-support.html", "Administrative enquiry received");
}
function signedInEmail(request) {
  return (
    request.headers.get("oai-authenticated-user-email") || ""
  ).toLowerCase();
}
function clientMailingAddress(client) {
  return client.mailingAddress
    ? `<p><strong>Client mailing address:</strong><br>${escapeHtml(client.mailingAddress).replace(/\r?\n/g, "<br>")}</p>`
    : "";
}
function requestCard(r) {
  const key = `submissions/${r.reference}/submission.json`;
  return `<article class="card"><h2>${escapeHtml(r.reference)} · ${escapeHtml(r.status)}</h2><p class="meta">${escapeHtml(SERVICE_TYPES[r.serviceType] || SERVICE_TYPES.process)} · Received ${escapeHtml(new Date(r.createdAt).toLocaleString("en-CA", { timeZone: "America/Vancouver" }))} · <a href="/admin/print?key=${encodeURIComponent(key)}">Print or save as PDF</a></p><div class="grid"><div><h3>Client</h3><p><strong>${escapeHtml(r.client.type)}</strong><br>${escapeHtml(r.client.company || "No company")}<br>${escapeHtml(r.client.name || [r.client.firstName, r.client.lastName].filter(Boolean).join(" "))}<br><a href="mailto:${escapeHtml(r.client.email)}">${escapeHtml(r.client.email)}</a><br>${escapeHtml(r.client.phone)}</p>${clientMailingAddress(r.client)}</div><div><h3>Service</h3><p>${!r.serviceType || r.serviceType === "process" ? `${escapeHtml([r.service.speed, r.service.area].filter(Boolean).join(" · "))}<br>${escapeHtml(r.recipient.firstName)} ${escapeHtml(r.recipient.lastName)}<br>${escapeHtml([r.recipient.address, r.recipient.city && [r.recipient.city, r.recipient.province].filter(Boolean).join(" ")].filter(Boolean).join(", "))}<br>Documents to serve: ${escapeHtml(r.service.documentDescription)}<br>` : r.courier ? `Pickup: ${escapeHtml(r.courier.pickupAddress)}<br>Delivery: ${escapeHtml(r.courier.deliveryAddress)}<br>` : r.recipient.city ? `Location: ${escapeHtml(r.recipient.city)}<br>` : ""}${r.service.deadline ? `Deadline: ${escapeHtml(r.service.deadline)}` : ""}</p></div></div><h3>Instructions</h3><p>${escapeHtml(r.recipient.instructions || "None provided")}</p>${r.estimate?.lines ? `<h3>Estimate</h3><pre>${escapeHtml(r.estimate.lines)}</pre><p><strong>Estimated total ${escapeHtml(r.estimate.total)}</strong></p>` : ""}<h3>Documents</h3><ul>${r.files.map((f) => `<li><a href="/admin/file?key=${encodeURIComponent(f.key)}">${escapeHtml(f.name)}</a> · ${(f.size / 1024 / 1024).toFixed(2)} MB</li>`).join("")}</ul></article>`;
}
function inquiryCard(r) {
  const key = `inquiries/${r.reference}/inquiry.json`;
  return `<article class="card"><h2>${escapeHtml(r.reference)} · ${escapeHtml(r.status)}</h2><p class="meta">Administrative support enquiry · Received ${escapeHtml(new Date(r.createdAt).toLocaleString("en-CA", { timeZone: "America/Vancouver" }))} · <a href="/admin/print?key=${encodeURIComponent(key)}">Print or save as PDF</a></p><div class="grid"><div><h3>Client</h3><p><strong>${escapeHtml(r.client.type)}</strong><br>${escapeHtml(r.client.company || "No company")}<br>${escapeHtml(r.client.firstName)} ${escapeHtml(r.client.lastName)}<br><a href="mailto:${escapeHtml(r.client.email)}">${escapeHtml(r.client.email)}</a><br>${escapeHtml(r.client.phone || "No phone provided")}</p></div><div><h3>Support requested</h3><p>${r.inquiry.support.map(escapeHtml).join("<br>")}<br>Preferred start or deadline: ${escapeHtml(r.inquiry.timeline || "Not specified")}</p></div></div><h3>Details</h3><p>${escapeHtml(r.inquiry.details).replaceAll("\n", "<br>")}</p></article>`;
}
function messageCard(message) {
  const key = `messages/${message.reference}/message.json`;
  return `<article class="card"><h2>${escapeHtml(message.reference)} · ${escapeHtml(message.name)}</h2><p class="meta">Received ${escapeHtml(new Date(message.createdAt).toLocaleString("en-CA", { timeZone: "America/Vancouver" }))} · <a href="/admin/print?key=${encodeURIComponent(key)}">Print or save as PDF</a></p><p><a href="mailto:${encodeURIComponent(message.email)}">${escapeHtml(message.email)}</a>${message.phone ? ` · ${escapeHtml(message.phone)}` : ""}</p><p>${escapeHtml(message.message).replaceAll("\n", "<br>")}</p></article>`;
}
const PRINTABLE_KEY = /^(submissions\/RS-\d{8}-[A-F0-9]{6}\/submission\.json|messages\/RS-\d{8}-[A-F0-9]{6}\/message\.json|inquiries\/RA-\d{8}-[A-F0-9]{6}\/inquiry\.json)$/;
function printShell(content) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RapidServe Request Inbox</title><style>body{margin:0;background:#f5f1e8;color:#102d32;font:16px/1.5 system-ui}header{padding:1.2rem 5vw;background:#102d32;color:white}main{max-width:900px;margin:auto;padding:2rem 5vw}.card{margin:1rem 0;padding:1.3rem;background:white;border-left:5px solid #d34f32}.meta{color:#52676b}.grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}a{color:#b33a22;font-weight:700}button{font:inherit;padding:.6rem 1.2rem;background:#d34f32;color:white;border:0;border-radius:6px;cursor:pointer}td{padding:.55rem;border-bottom:1px solid #ddd;vertical-align:top}@media(max-width:650px){.grid{grid-template-columns:1fr}}@media print{.no-print{display:none}body{background:white}}</style></head><body><header class="no-print"><strong>RAPIDSERVE · Request Inbox</strong></header><main><p class="no-print"><button onclick="window.print()">Print or save as PDF</button></p>${content}</main></body></html>`;
}
async function adminPrint(request, env) {
  if (!OWNER_EMAILS.has(signedInEmail(request)))
    return new Response("Unauthorized", { status: 401 });
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!PRINTABLE_KEY.test(key)) return new Response("Invalid record", { status: 400 });
  const stored = await env.BUCKET.get(key);
  if (!stored) return new Response("Not found", { status: 404 });
  const record = await stored.json();
  const content = key.startsWith("submissions/") ? requestCard(record)
    : key.startsWith("inquiries/") ? inquiryCard(record)
    : messageCard(record);
  return new Response(printShell(content), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" },
  });
}
function adminShell(content) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RapidServe Request Inbox</title><style>body{margin:0;background:#f5f1e8;color:#102d32;font:16px/1.5 system-ui}header{padding:1.2rem 5vw;background:#102d32;color:white}main{max-width:1100px;margin:auto;padding:2rem 5vw}.card{margin:1rem 0;padding:1.3rem;background:white;border-left:5px solid #d34f32}.meta{color:#52676b}.grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}a{color:#b33a22;font-weight:700}table{width:100%;border-collapse:collapse}td{padding:.55rem;border-bottom:1px solid #ddd;vertical-align:top}@media(max-width:650px){.grid{grid-template-columns:1fr}}</style></head><body><header><strong>RAPIDSERVE · Request Inbox</strong></header><main>${content}</main></body></html>`;
}
async function admin(request, env) {
  const email = signedInEmail(request);
  if (!email)
    return new Response(
      adminShell(
        '<h1>Private request inbox</h1><p>Sign in with the RapidServe owner account to view submissions and documents.</p><p><a href="/signin-with-chatgpt?returnTo=/admin">Sign in securely</a></p>',
      ),
      { status: 401, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  if (!OWNER_EMAILS.has(email))
    return new Response(
      adminShell(
        "<h1>Access denied</h1><p>This account is not authorized to view RapidServe submissions.</p>",
      ),
      { status: 403, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  const messageListing = await env.BUCKET.list({ prefix: "messages/" }),
    listing = await env.BUCKET.list({ prefix: "submissions/" }),
    inquiryListing = await env.BUCKET.list({ prefix: "inquiries/" }),
    records = [],
    inquiries = [],
    messages = [];
  for (const object of messageListing.objects
    .filter((o) => o.key.endsWith("/message.json"))
    .sort((a, b) => b.uploaded - a.uploaded)
    .slice(0, 100)) {
    const stored = await env.BUCKET.get(object.key);
    if (stored) messages.push(await stored.json());
  }
  for (const object of listing.objects
    .filter((o) => o.key.endsWith("/submission.json"))
    .sort((a, b) => b.uploaded - a.uploaded)
    .slice(0, 100)) {
    const stored = await env.BUCKET.get(object.key);
    if (stored) records.push(await stored.json());
  }
  for (const object of inquiryListing.objects
    .filter((o) => o.key.endsWith("/inquiry.json"))
    .sort((a, b) => b.uploaded - a.uploaded)
    .slice(0, 100)) {
    const stored = await env.BUCKET.get(object.key);
    if (stored) inquiries.push(await stored.json());
  }
  const cards = records.length ? records.map(requestCard).join("") : "<p>No service requests have been submitted yet.</p>";
  const inquiryCards = inquiries.length ? inquiries.map(inquiryCard).join("") : "<p>No administrative enquiries have been submitted yet.</p>";
  const messageCards = messages.map(messageCard).join("") || "<p>No general contact messages yet.</p>";
  return new Response(
    adminShell(
      `<h1>Contact messages</h1>${messageCards}<h1>Earlier administrative enquiries</h1>${inquiryCards}<h1>Service requests</h1><p class="meta">Secure submissions and uploaded documents appear here.</p>${cards}`,
    ),
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    },
  );
}
async function adminFile(request, env) {
  if (!OWNER_EMAILS.has(signedInEmail(request)))
    return new Response("Unauthorized", { status: 401 });
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!/^submissions\/RS-\d{8}-[A-F0-9]{6}\/files\/[\w.-]+$/.test(key) || key.includes(".."))
    return new Response("Invalid file", { status: 400 });
  const object = await env.BUCKET.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("content-type", "application/octet-stream");
  if (!headers.get("content-disposition")?.startsWith("attachment;")) {
    headers.set("content-disposition", `attachment; filename="${safeName(key.split("/").pop())}"`);
  }
  headers.set("x-content-type-options", "nosniff");
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "private, no-store");
  return new Response(object.body, { headers });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/api/contact")
      return sendContactMessage(request, env);
    if (request.method === "POST" && url.pathname === "/api/request")
      return submit(request, env);
    if (request.method === "POST" && url.pathname === "/api/admin-inquiry")
      return submitAdminInquiry(request, env);
    if (request.method === "GET" && url.pathname === "/admin")
      return admin(request, env);
    if (request.method === "GET" && url.pathname === "/admin/file")
      return adminFile(request, env);
    if (request.method === "GET" && url.pathname === "/admin/print")
      return adminPrint(request, env);
    if (request.method === "GET") {
      if (url.pathname === "/express-request.html" || url.pathname === "/admin-support.html") {
        const target = new URL("/request.html#request", url);
        const service = (url.searchParams.get("service") || "").slice(0, 200);
        const type = url.pathname === "/express-request.html" ? "process"
          : /courier|delivery/i.test(service) ? "courier" : /registry|filing/i.test(service) ? "filing" : "admin";
        target.searchParams.set("type", type);
        if (service) target.searchParams.set("service", service);
        const area = url.searchParams.get("area");
        if (type === "process" && area) target.searchParams.set("area", area.slice(0, 120));
        return new Response(null, { status: 302, headers: { location: target.pathname + target.search + target.hash } });
      }
      const response = serveAsset(url.pathname);
      if (response) return response;
    }
    return new Response("Not found", { status: 404 });
  },
};
