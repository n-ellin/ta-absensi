// Pembaca/penulis .xlsx minimal (ZIP + XML) memakai API browser, tanpa dependency.
const MAX_ENTRY_BYTES = 20 * 1024 * 1024; // cegah zip bomb

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const reader = new Blob([data])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
    .getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_ENTRY_BYTES) throw new Error("Isi file terlalu besar");
    chunks.push(value as Uint8Array<ArrayBuffer>);
  }
  return new Blob(chunks).text();
}

async function unzip(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("Bukan file ZIP");

  const entries = new Map<string, { method: number; data: Uint8Array<ArrayBuffer> }>();
  const decoder = new TextDecoder();
  let pos = view.getUint32(end + 16, true);
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    const nameLength = view.getUint16(pos + 28, true);
    const name = decoder.decode(new Uint8Array(buffer, pos + 46, nameLength));
    const local = view.getUint32(pos + 42, true);
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    entries.set(name, {
      method: view.getUint16(pos + 10, true),
      data: new Uint8Array(buffer, start, view.getUint32(pos + 20, true)),
    });
    pos += 46 + nameLength + view.getUint16(pos + 30, true) + view.getUint16(pos + 32, true);
  }

  return async (name: string): Promise<Document | null> => {
    const entry = entries.get(name);
    if (!entry) return null;
    const text = entry.method === 0 ? decoder.decode(entry.data) : await inflate(entry.data);
    return new DOMParser().parseFromString(text, "application/xml");
  };
}

const tags = (node: Document | Element, name: string) =>
  Array.from(node.getElementsByTagNameNS("*", name));
const textOf = (node: Element) => tags(node, "t").map((t) => t.textContent ?? "").join("");

/** Baris tidak kosong dari sheet pertama; tiap sel berupa string. */
export async function readFirstSheet(buffer: ArrayBuffer): Promise<string[][]> {
  const read = await unzip(buffer);
  const workbook = await read("xl/workbook.xml");
  const rels = await read("xl/_rels/workbook.xml.rels");
  if (!workbook || !rels) throw new Error("Bukan workbook Excel");

  const relId = tags(workbook, "sheet")[0]?.getAttribute("r:id");
  const target = tags(rels, "Relationship")
    .find((r) => r.getAttribute("Id") === relId)
    ?.getAttribute("Target");
  if (!target) throw new Error("Sheet tidak ditemukan");

  const sheet = await read(target.startsWith("/") ? target.slice(1) : `xl/${target}`);
  if (!sheet) throw new Error("Sheet tidak ditemukan");
  const sharedDoc = await read("xl/sharedStrings.xml");
  const shared = sharedDoc ? tags(sharedDoc, "si").map(textOf) : [];

  return tags(sheet, "row")
    .map((row) => {
      const cells: string[] = [];
      tags(row, "c").forEach((cell, index) => {
        const letters = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
        const column = letters
          ? [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1
          : index;
        if (column > 100) return;
        const value = tags(cell, "v")[0]?.textContent ?? "";
        const type = cell.getAttribute("t");
        cells[column] =
          type === "s" ? (shared[Number(value)] ?? "")
          : type === "inlineStr" ? textOf(cell)
          : value;
      });
      return Array.from(cells, (c) => (c ?? "").trim());
    })
    .filter((cells) => cells.some(Boolean));
}

function crc32(data: Uint8Array): number {
  let crc = ~0;
  for (const byte of data) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

/** ZIP tanpa kompresi. */
function zip(files: Record<string, string>): Blob {
  const encoder = new TextEncoder();
  const body: Uint8Array<ArrayBuffer>[] = [];
  const directory: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;

  for (const [path, content] of Object.entries(files)) {
    const name = encoder.encode(path);
    const data = encoder.encode(content);
    const crc = crc32(data);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(12, 33, true); // 1 Jan 1980
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(14, 33, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, data.length, true);
    central.setUint32(24, data.length, true);
    central.setUint16(28, name.length, true);
    central.setUint32(42, offset, true);

    body.push(new Uint8Array(local.buffer), name, data);
    directory.push(new Uint8Array(central.buffer), name);
    offset += 30 + name.length + data.length;
  }

  const count = Object.keys(files).length;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, count, true);
  end.setUint16(10, count, true);
  end.setUint32(12, directory.reduce((n, part) => n + part.length, 0), true);
  end.setUint32(16, offset, true);

  return new Blob([...body, ...directory, new Uint8Array(end.buffer)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

/** Workbook satu sheet berisi baris header. Nilai header harus aman untuk XML. */
export function createHeaderWorkbook(headers: readonly string[]): Blob {
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const pkg = "http://schemas.openxmlformats.org/package/2006";
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const cells = headers
    .map((h, i) => `<c r="${String.fromCharCode(65 + i)}1" t="inlineStr"><is><t>${h}</t></is></c>`)
    .join("");

  return zip({
    "[Content_Types].xml": `${xml}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.worksheet+xml"/></Types>`,
    "_rels/.rels": `${xml}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${xml}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="Pola Mingguan" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${xml}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    "xl/worksheets/sheet1.xml": `${xml}<worksheet xmlns="${main}"><cols><col min="1" max="${headers.length}" width="22" customWidth="1"/></cols><sheetData><row r="1">${cells}</row></sheetData></worksheet>`,
  });
}
