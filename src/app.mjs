// Renders status.json. Text only (textContent), never HTML, so data cannot become markup.
import { validate, summarize, formatUpdated } from "./lib.mjs";

const res = await fetch("status.json");
const status = await res.json();
const services = validate(status);

document.getElementById("summary").textContent = summarize(services);
document.getElementById("updated").textContent = formatUpdated(status.updated);
const list = document.getElementById("services");
for (const s of services) {
  const li = document.createElement("li");
  li.dataset.state = s.state;
  li.textContent = `${s.name}: ${s.state}`;
  list.append(li);
}
