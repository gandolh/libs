import { existsSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

export function projectsDir() {
  const raw = process.env.PROJECTS_DIR?.trim() || "~/projects";
  if (raw === "~") return homedir();
  return resolve(raw.startsWith("~/") ? join(homedir(), raw.slice(2)) : raw);
}

function folders(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

const isCheckout = (dir) => existsSync(join(dir, ".git"));

export function findCheckout(name, root = projectsDir()) {
  const spots = [join(root, name)];
  for (const group of folders(root)) {
    if (group !== name && !group.startsWith(".")) spots.push(join(root, group, name));
  }
  const found = spots.filter(isCheckout);
  if (found.length === 0) {
    throw new Error(
      `no ${name} checkout in ${root}, directly or one group folder down: clone it there, or set PROJECTS_DIR`,
    );
  }
  if (found.length > 1) {
    throw new Error(
      `more than one ${name} checkout: ${found.join(", ")}. Keep one, or point PROJECTS_DIR at the folder holding the one to use`,
    );
  }
  return found[0];
}

export function listCheckouts(root = projectsDir()) {
  const found = [];
  for (const top of folders(root).filter((name) => !name.startsWith("."))) {
    const dir = join(root, top);
    if (isCheckout(dir)) {
      found.push({ name: top, dir });
      continue;
    }
    for (const name of folders(dir).filter((child) => !child.startsWith("."))) {
      if (isCheckout(join(dir, name))) found.push({ name, dir: join(dir, name) });
    }
  }
  return found.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
