import { cp, mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");

export async function scratchFolder(purpose: string): Promise<string> {
  return mkdtemp(join(tmpdir(), `libraries-${purpose}-`));
}

export async function librariesRoot(scratch: string): Promise<string> {
  const root = join(scratch, "libraries");
  await mkdir(join(root, "packages"), { recursive: true });
  await cp(join(REPO, "test", "fixtures", "packages", "example"), join(root, "packages", "example"), {
    recursive: true,
  });
  await cp(join(REPO, "LICENSE"), join(root, "LICENSE"));
  return root;
}
