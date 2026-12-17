import { loadSkills } from "../src/lib.js";
import { writeFile } from "node:fs/promises";
const skills = await loadSkills();
const catalog = skills.map(({slug,title,category,tags,description,example,path}) => ({slug,title,category,tags,description,example,path}));
await writeFile(new URL("../assets/catalog.json", import.meta.url), JSON.stringify(catalog, null, 2) + "\n");
console.log(`catalogue: ${catalog.length} skills`);
