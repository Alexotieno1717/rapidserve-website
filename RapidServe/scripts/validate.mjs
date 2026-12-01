import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
for(const file of ['dist/server/index.js','dist/request.html','dist/contact.html','.openai/hosting.json']){if(!fs.existsSync(file))throw new Error(`Missing ${file}`)}
const home=fs.readFileSync('dist/index.html','utf8');
for(const text of ['Welcome to RapidServe','About RapidServe','Request service','FAQ','contact.html']){if(!home.includes(text))throw new Error(`Missing ${text}`)}
const request=fs.readFileSync('dist/request.html','utf8');
assert.match(request, /<legend>Step 1 of 2: Your details<\/legend>[\s\S]*<legend>Step 2 of 2: Service details<\/legend>[\s\S]*<legend>Who do you want us to serve\?<\/legend>/);
assert.doesNotMatch(request, /id="quick-calculator"/);
assert.match(request, /id="courier-addresses"[^>]*hidden disabled[\s\S]*name="pickupAddress"[^>]*required[\s\S]*name="deliveryAddress"[^>]*required/);
const pricing=fs.readFileSync('dist/pricing.html','utf8');
assert.match(pricing, /<details class="intake-branch" id="estimator">\s*<summary>Get a process-serving estimate<\/summary>/);
assert.match(pricing, /id="calc-estimate-result" hidden/);
assert.match(home, /href="index\.html#about">About<\/a>/);
assert.match(home, /<section id="about"/);
const contact=fs.readFileSync('dist/contact.html','utf8');
assert.match(contact, /Phone \(optional\) <input name="phone" type="tel" autocomplete="tel" maxlength="40">/);
for (const token of ['href="tel:+12366651088"', 'href="sms:+12366651088"', 'data-copy-phone', 'href="#contact-message-card"']) assert(contact.includes(token), token);
for(const text of ['Submit request securely','Urgent — within 2–6 hours','request-form']){if(!request.includes(text))throw new Error(`Missing ${text}`)}
assert.doesNotMatch(request, /Optional extras and mileage|id="process-city"|id="request-area"|name="deadline"/);
for (const filename of fs.readdirSync('dist').filter((name) => name.endsWith('.html'))) {
  const page = fs.readFileSync(`dist/${filename}`, 'utf8');
  const canUpload = filename === 'request.html' || filename === 'express-request.html';
  assert.equal(/name="documents" type="file" multiple/.test(page), canUpload, filename);
  assert.equal(/enctype="multipart\/form-data"/.test(page), canUpload, filename);
}
if (!fs.existsSync('dist/rapidserve-logo.png')) throw new Error('Missing RapidServe logo');
const faq=fs.readFileSync('dist/faq.html','utf8');
const services=fs.readFileSync('dist/services.html','utf8');
const serviceCards=[...services.matchAll(/<article class="card" id="([^"]+)">\s*<h3>([^<]+)<\/h3>/g)].map(m=>m.slice(1));
const faqGroups=[...faq.matchAll(/<details class="faq-service" id="([^"]+)">\s*<summary>([^<]+)<\/summary>\s*<div class="faq-questions">\s*<details>/g)].map(m=>m.slice(1));
assert(serviceCards.length > 0);
for (const card of services.matchAll(/<article class="card" id="([^"]+)">\s*<h3>([^<]+)<\/h3>([\s\S]*?)<\/article>/g)) {
  const url = new URL(card[3].match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"), "https://example.test/");
  assert.equal(url.searchParams.get("service"), card[2], card[1]);
  assert.equal(url.searchParams.get("type"), ({ "process-serving": "process", registry: "filing", courier: "courier" })[card[1]] || "admin");
}
assert.deepEqual(faqGroups, serviceCards, 'FAQ dropdowns must match the Services page');
assert.doesNotMatch(faq, /<details[^>]*\bopen\b/, 'FAQ dropdowns should start closed');
for(const text of ['What if the person refuses','How do you handle confidential documents?','Do I send originals, or are copies fine?']){if(!faq.includes(text))throw new Error(`Missing FAQ content: ${text}`)}
for(const removed of ['Do you provide legal advice?','Keremeos','Fernie','Sparwood','Invermere']){if(faq.includes(removed))throw new Error(`Removed content still present in FAQ: ${removed}`)}
const build=fs.readFileSync('scripts/build.mjs','utf8');
for(const file of ['"request.html"','"contact.html"']){if(!build.includes(file))throw new Error(`${file} is not included in the Worker asset build`)}
const coverage = fs.readFileSync('dist/coverage.html', 'utf8');
assert.deepEqual([...coverage.matchAll(/<details class="coverage-hub" name="coverage-hubs">\s*<summary>([^<]+)<\/summary>/g)].map((match) => match[1]), ['Castlegar', 'Kelowna', 'Vernon', '100 Mile House']);
const coverageLinks = [...coverage.matchAll(/class="area" href="request\.html\?area=([^#]+)#request"/g)]
  .map((link) => decodeURIComponent(link[1]));
const context = vm.createContext({
  document: {
    querySelector: () => null,
    createElement: () => ({ dataset: {}, children: [], append(node) { this.children.push(node); } }),
  },
});
vm.runInContext(fs.readFileSync('dist/site.js', 'utf8'), context);
const extrasCheck = JSON.parse(vm.runInContext(`
  const values = {type:'process', estimate:'1', speed:'35', distance:'10', recipients:'2', attempts:'2', bw:'10', colour:'3', proof:'aoa', postage:'yes'};
  const target = Object.fromEntries(Object.keys(values).filter(key => !['type','estimate'].includes(key)).map(key => [key, {}]));
  applyQuoteOptions({get:key => values[key] ?? null}, target);
  const total = calculate({speed:target.speed.value,distance:+target.distance.value,recipients:+target.recipients.value,attempts:+target.attempts.value,bw:+target.bw.value,colour:+target.colour.value,proofType:target.proof.value,postage:target.postage.checked}).total;
  JSON.stringify({target, total:total.toFixed(2)});
`, context));
assert.deepEqual(extrasCheck.target, {speed:{value:'rush'}, distance:{value:'10'}, recipients:{value:'2'}, attempts:{value:'2'}, bw:{value:'10'}, colour:{value:'3'}, proof:{value:'aoa'}, postage:{checked:true}});
assert.equal(extrasCheck.total, '279.51');
const proofFee = type => vm.runInContext(
  `calculate({speed:'standard',distance:0,recipients:1,attempts:0,proofType:${JSON.stringify(type)}}).total`,
  context,
) - 68;
assert.equal(proofFee('aoa'), 45);
assert.equal(proofFee('aos'), 35);
const areas = JSON.parse(vm.runInContext('JSON.stringify(AREAS)', context));
assert.deepEqual(coverageLinks, areas.map(([name]) => name));
assert.equal(new Set(coverageLinks).size, coverageLinks.length);
assert(coverageLinks.includes('Ashcroft') && !coverageLinks.includes('Kamloops'));
assert.deepEqual(areas.find(([name]) => name === 'Ashcroft'), ['Ashcroft', null]);
for (const [name, km] of [['Kelowna', 10], ['Nakusp', 292], ['Kaslo', 226]])
  assert.deepEqual(areas.find(area => area[0] === name), [name, km]);
const resultNodes = new Map();
context.document.querySelector = id => {
  if (!resultNodes.has(id)) resultNodes.set(id, {});
  return resultNodes.get(id);
};
for (const [speed, area, distance, ready, pending] of [
  ['', '', '', false, false],
  ['standard', '', '', true, true],
  ['standard', 'Other', '', true, true],
  ['standard', 'Kelowna', '0', true, true],
  ['standard', 'Kelowna', '10', true, false],
]) {
  context.testEstimate = { speed, area, distance };
  const state = vm.runInContext(`paint(calculate({speed: testEstimate.speed, distance: Number(testEstimate.distance) || 0, recipients: 1, attempts: 0}), 'calc', testEstimate.speed, {value:testEstimate.area}, {value:testEstimate.distance})`, context);
  assert.equal(state.ready, ready);
  assert.equal(state.pending, pending);
  assert.equal(resultNodes.get('#calc-total').textContent, !ready ? '' : pending ? '$68.00' : '$77.80');
  if (pending) assert.match(resultNodes.get('#calc-total-label').textContent, /before mileage/);
}
context.document.querySelector = () => null;
const areaChecks = JSON.parse(vm.runInContext(`
  const menuMock = {children: [], append(group) {this.children.push(group)}, querySelector: () => null};
  areaOptions(menuMock);
  const [castlegar, kelowna, vernon, cariboo, other] = menuMock.children;
  const choice = {value: 'Vernon', selectedOptions:[vernon.children[0]]};
  const distance = {value:'88'};
  useAreaDistance(choice, distance);
  const result = {hubs:[castlegar.label,kelowna.label,vernon.label,cariboo.label], other:other.value,
    cleared:distance.value, pending:travelPending(choice,distance), known:castlegar.children[0].dataset.km};
  distance.value = '16';
  result.manualEstimate = !travelPending(choice,distance);
  choice.value = 'Castlegar';
  choice.selectedOptions = [castlegar.children[0]];
  useAreaDistance(choice, distance);
  result.retainsCastlegar = distance.value;
  JSON.stringify(result);
`, context));
assert.deepEqual(areaChecks, {
  hubs:['Castlegar area','Kelowna area','Vernon area','100 Mile House area'], other:'Other', cleared:'',
  pending:true, known:10, manualEstimate:true, retainsCastlegar:10,
});
console.log(`RapidServe artifact validated; ${coverageLinks.length} coverage links match the form options`);
