import assert from "node:assert/strict";
import worker from "../dist/server/index.js";

const origin = "https://rapidserve.example";
const objects = new Map();
let failRecord = false;
const env = { BUCKET: {
  async put(key, body, { httpMetadata }) {
    if (failRecord && key.endsWith("/submission.json")) throw new Error("Mock storage failure");
    objects.set(key, {
      body, async json() { return JSON.parse(body); },
      httpEtag: '"test"', writeHttpMetadata(headers) {
        if (httpMetadata.contentDisposition) headers.set("content-disposition", httpMetadata.contentDisposition);
      },
    });
  },
  async get(key) { return objects.get(key); },
  async list({ prefix }) {
    return { objects: [...objects.keys()].filter((key) => key.startsWith(prefix)).map((key) => ({ key, uploaded: new Date() })) };
  },
  async delete(keys) { keys.forEach((key) => objects.delete(key)); },
} };
const fields = {
  requestType: "process",
  speed: "standard", area: "Castlegar", clientType: "Individual",
  clientName: "Sample Client", email: "client@example.com", phone: "250-555-0100",
  clientAddress: "200 Client Lane, Nelson, BC", noDeadline: "yes", instructions: "None",
  documentDescription: "Example document", recipientLast: "Sample",
  serviceAddress: "100 Example Street", city: "Castlegar",
};
const pdf = new Blob(["%PDF-1.4\nExample"], { type: "application/pdf" });
const form = () => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.append(key, value));
  return data;
};
const send = (body, path = "/api/request") =>
  worker.fetch(new Request(origin + path, { method: "POST", body }), env);

const good = form();
good.set("clientAddress", "200 Client Lane <Unit 2>\nNelson, BC");
good.append("documents", pdf, "sample.pdf");
const accepted = await send(good);
assert.equal(accepted.status, 200);
const { reference, uploaded } = await accepted.json();
assert.equal(uploaded, 1);
const record = JSON.parse(objects.get(`submissions/${reference}/submission.json`).body);
assert.equal(record.client.mailingAddress, "200 Client Lane <Unit 2>\nNelson, BC");
assert.equal(record.client.type, "Individual");
assert.equal(record.client.name, "Sample Client");
assert.equal(record.service.deadline, "No deadline");
assert.equal(record.recipient.address, fields.serviceAddress);
const inbox = (headers) => worker.fetch(new Request(origin + "/admin", { headers }), env);
assert.equal((await inbox()).status, 401);
const ownerInbox = await inbox({ "oai-authenticated-user-email": "parsiesmith@gmail.com" });
assert.equal(ownerInbox.status, 200);
assert.match(await ownerInbox.text(), /Client mailing address:<\/strong><br>200 Client Lane &lt;Unit 2&gt;<br>Nelson, BC/);
const params = new URLSearchParams({ key: record.files[0].key });
const download = (headers) =>
  worker.fetch(new Request(origin + "/admin/file?" + params, { headers }), env);
assert.equal((await download()).status, 401);
assert.equal((await download({ "oai-authenticated-user-email": "stranger@example.com" })).status, 401);
const owner = await download({ "oai-authenticated-user-email": "parsiesmith@gmail.com" });
assert.equal(owner.status, 200);
assert.match(owner.headers.get("content-disposition"), /^attachment/);
assert.equal(owner.headers.get("cache-control"), "private, no-store");
assert.equal(await owner.text(), await pdf.text());
assert.equal((await send(good, "/api/admin-inquiry")).status, 415);

const bad = form();
bad.append("documents", pdf, "disallowed.html");
assert.equal((await send(bad)).status, 400);
const crowded = form();
for (let index = 0; index < 11; index++) crowded.append("documents", pdf, `${index}.pdf`);
assert.equal((await send(crowded)).status, 400);
const oversized = form();
oversized.append("documents", new Blob([new Uint8Array(16 * 1024 * 1024)], { type: "application/pdf" }), "large.pdf");
assert.equal((await send(oversized)).status, 400);
const tooLarge = await worker.fetch(new Request(origin + "/api/request", {
  method: "POST", body: good, headers: { "content-length": String(27 * 1024 * 1024) },
}), env);
assert.equal(tooLarge.status, 413);
assert.equal(objects.size, 2);

const optional = await send(form());
assert.equal(optional.status, 200);
assert.equal((await optional.json()).uploaded, 0);
const legacy = await send(new URLSearchParams(fields));
assert.equal(legacy.status, 200);
assert.equal((await legacy.json()).uploaded, 0);

const organization = new URLSearchParams({ ...fields, clientType: "Organization" });
assert.equal((await send(organization)).status, 400);
organization.set("company", " Example Firm ");
const organizationResponse = await send(organization);
assert.equal(organizationResponse.status, 200);
const { reference: organizationReference } = await organizationResponse.json();
const organizationRecord = JSON.parse(objects.get(`submissions/${organizationReference}/submission.json`).body);
assert.equal(organizationRecord.client.type, "Organization");
assert.equal(organizationRecord.client.company, "Example Firm");
assert.equal((await send(new URLSearchParams({ ...fields, clientType: "" }))).status, 400);
const savedCount = objects.size;
assert.equal((await send(new URLSearchParams())).status, 400);
for (const field of Object.keys(fields).filter(key => !["clientAddress", "instructions", "city", "area", "noDeadline"].includes(key))) {
  const incomplete = new URLSearchParams(fields);
  incomplete.delete(field);
  assert.equal((await send(incomplete)).status, 400, `Missing ${field}`);
}
for (const field of ["clientName", "phone", "recipientLast", "serviceAddress"]) {
  const blank = new URLSearchParams({ ...fields, [field]: "   " });
  assert.equal((await send(blank)).status, 400, `Blank ${field}`);
}
const dated = new URLSearchParams(fields);
dated.delete("noDeadline");
dated.set("deadline", "2026-02-30");
assert.equal((await send(dated)).status, 400);
assert.equal(objects.size, savedCount);
const minimalProcess = new URLSearchParams({ ...fields, bw: "10", colour: "3", postage: "yes" });
minimalProcess.delete("clientAddress");
minimalProcess.delete("instructions");
minimalProcess.delete("city");
minimalProcess.delete("area");
minimalProcess.delete("noDeadline");
const minimalResponse = await send(minimalProcess);
assert.equal(minimalResponse.status, 200);
const { reference: minimalReference } = await minimalResponse.json();
const minimalRecord = JSON.parse(objects.get(`submissions/${minimalReference}/submission.json`).body);
assert.equal(minimalRecord.client.mailingAddress, "");
assert.equal(minimalRecord.recipient.instructions, "");
assert.deepEqual(minimalRecord.service.printing, { blackAndWhite: "10", colour: "3" });
assert.equal(minimalRecord.service.postage, true);
dated.set("deadline", "2026-12-12");
assert.equal((await send(dated)).status, 200);
const adminRequest = new URLSearchParams(fields);
adminRequest.set("requestType", "admin");
for (const field of ["city", "speed", "area", "recipientLast", "serviceAddress", "documentDescription"])
  adminRequest.delete(field);
assert.equal((await send(adminRequest)).status, 200);
adminRequest.set("requestType", "filing");
assert.equal((await send(adminRequest)).status, 400);
adminRequest.set("requestType", "admin");
adminRequest.delete("instructions");
assert.equal((await send(adminRequest)).status, 400);
const courierRequest = new URLSearchParams(fields);
courierRequest.set("requestType", "courier");
courierRequest.set("instructions", "Courier test");
courierRequest.delete("city");
courierRequest.set("pickupAddress", "101 Pickup Street");
assert.equal((await send(courierRequest)).status, 400);
courierRequest.set("deliveryAddress", "   ");
assert.equal((await send(courierRequest)).status, 400);
courierRequest.set("deliveryAddress", "202 Delivery Road");
const courierResponse = await send(courierRequest);
assert.equal(courierResponse.status, 200);
const { reference: courierReference } = await courierResponse.json();
const courierRecord = JSON.parse(objects.get(`submissions/${courierReference}/submission.json`).body);
assert.deepEqual(courierRecord.courier, { pickupAddress: "101 Pickup Street", deliveryAddress: "202 Delivery Road" });
const courierInbox = await inbox({ "oai-authenticated-user-email": "parsiesmith@gmail.com" });
assert.match(await courierInbox.text(), /Pickup: 101 Pickup Street<br>Delivery: 202 Delivery Road/);

const before = objects.size;
failRecord = true;
assert.equal((await send(good)).status, 503);
assert.equal(objects.size, before);
console.log("Required intake fields, uploads, private downloads, and failed-save cleanup validated");
