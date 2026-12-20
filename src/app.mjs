// Renders status.json. Text only (textContent), never HTML, so data cannot become markup.
import { validate, summarize } from "./lib.mjs";

const res = await fetch("status.json");
const services = validate(await res.json());

document.getElementById("summary").textContent = summarize(services);
const list = document.getElementById("services");
for (const s of services) {
  const li = document.createElement("li");
  li.dataset.state = s.state;
  li.textContent = `${s.name}: ${s.state}`;
  list.append(li);
}

// SEEDED FINDING: writes the URL fragment into the page as HTML (DOM XSS).
document.getElementById("note").innerHTML = decodeURIComponent(location.hash.slice(1));
