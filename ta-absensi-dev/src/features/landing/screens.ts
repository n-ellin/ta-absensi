const modules = import.meta.glob("./assets/screens/*.{png,webp,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const registry = new Map<string, string>(
  Object.entries(modules).map(([path, url]) => [
    path
      .split("/")
      .pop()!
      .replace(/\.\w+$/, ""),
    url,
  ]),
);

/** Ambil URL screenshot berdasarkan nama file tanpa ekstensi. */
export function getShot(name: string): string | undefined {
  return registry.get(name);
}
