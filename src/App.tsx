import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import * as XLSX from "xlsx";
import "./App.css";

type Product = {
  code: string;
  description: string;
  application: string;
  ean: string;
};

type OrderItem = {
  code: string;
  quantity: number;
};

type Label = Product & {
  labelNumber: number;
};

type ImportState<T> = {
  fileName: string;
  rows: T[];
  error: string;
};

const emptyProducts: ImportState<Product> = {
  fileName: "",
  rows: [],
  error: "",
};

const emptyOrders: ImportState<OrderItem> = {
  fileName: "",
  rows: [],
  error: "",
};

const headerAliases = {
  code: ["codigo", "cod", "codproduto", "codigoproduto", "sku"],
  description: ["descricao", "descriacao", "descr", "desc", "produto"],
  application: ["aplicacao", "aplicaao", "aplic", "uso"],
  ean: ["ean", "codigoean", "codigo_ean", "codigobarras", "codigodebarras"],
  quantity: ["quantidade", "qtd", "qtde", "quant", "etiquetas"],
};

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeCell(value: unknown) {
  return String(value ?? "").trim();
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function calculateEan13CheckDigit(firstTwelveDigits: string) {
  const sum = firstTwelveDigits
    .split("")
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);

  return String((10 - (sum % 10)) % 10);
}

function normalizeEan13(value: string) {
  const digits = digitsOnly(value);

  if (digits.length === 12) {
    return `${digits}${calculateEan13CheckDigit(digits)}`;
  }

  return digits;
}

function isValidEan13(value: string) {
  const ean = normalizeEan13(value);

  if (!/^\d{13}$/.test(ean)) {
    return false;
  }

  return calculateEan13CheckDigit(ean.slice(0, 12)) === ean[12];
}

function findColumn(headers: string[], aliases: string[]) {
  const normalizedHeaders = headers.map(normalizeHeader);
  const normalizedAliases = aliases.map(normalizeHeader);
  const index = normalizedHeaders.findIndex((header) => normalizedAliases.includes(header));

  return index >= 0 ? headers[index] : "";
}

function readFirstSheet(file: File) {
  return new Promise<Record<string, unknown>[]>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const workbook = XLSX.read(reader.result, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];

        if (!firstSheetName) {
          reject(new Error("A planilha nao possui abas."));
          return;
        }

        const sheet = workbook.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          defval: "",
          raw: false,
        });

        resolve(rows);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error("Nao foi possivel ler o arquivo selecionado."));
    reader.readAsArrayBuffer(file);
  });
}

function getHeaders(rows: Record<string, unknown>[]) {
  return Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
}

function parseProducts(rows: Record<string, unknown>[]) {
  const headers = getHeaders(rows);
  const codeColumn = findColumn(headers, headerAliases.code);
  const descriptionColumn = findColumn(headers, headerAliases.description);
  const applicationColumn = findColumn(headers, headerAliases.application);
  const eanColumn = findColumn(headers, headerAliases.ean);

  if (!codeColumn || !descriptionColumn || !applicationColumn || !eanColumn) {
    throw new Error(
      "A planilha de produtos precisa ter as colunas codigo, descricao, aplicacao e codigo ean.",
    );
  }

  return rows
    .map((row) => ({
      code: normalizeCell(row[codeColumn]),
      description: normalizeCell(row[descriptionColumn]),
      application: normalizeCell(row[applicationColumn]),
      ean: normalizeEan13(normalizeCell(row[eanColumn])),
    }))
    .filter((product) => product.code);
}

function parseOrders(rows: Record<string, unknown>[]) {
  const headers = getHeaders(rows);
  const codeColumn = findColumn(headers, headerAliases.code);
  const quantityColumn = findColumn(headers, headerAliases.quantity);

  if (!codeColumn || !quantityColumn) {
    throw new Error("A planilha de quantidades precisa ter as colunas codigo e quantidade.");
  }

  return rows
    .map((row) => ({
      code: normalizeCell(row[codeColumn]),
      quantity: Number(digitsOnly(normalizeCell(row[quantityColumn]))),
    }))
    .filter((item) => item.code && item.quantity > 0);
}

function Barcode({ value }: { value: string }) {
  const barcodeRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!barcodeRef.current) {
      return;
    }

    JsBarcode(barcodeRef.current, value, {
      format: "EAN13",
      displayValue: false,
      margin: 0,
      height: 64,
      width: 2,
    });
  }, [value]);

  return <svg className="barcode" ref={barcodeRef} aria-label={`Codigo de barras ${value}`} />;
}

function App() {
  const [products, setProducts] = useState<ImportState<Product>>(emptyProducts);
  const [orders, setOrders] = useState<ImportState<OrderItem>>(emptyOrders);

  async function handleProductsFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const rows = await readFirstSheet(file);
      setProducts({ fileName: file.name, rows: parseProducts(rows), error: "" });
    } catch (error) {
      setProducts({
        fileName: file.name,
        rows: [],
        error: error instanceof Error ? error.message : "Erro ao importar produtos.",
      });
    }
  }

  async function handleOrdersFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const rows = await readFirstSheet(file);
      setOrders({ fileName: file.name, rows: parseOrders(rows), error: "" });
    } catch (error) {
      setOrders({
        fileName: file.name,
        rows: [],
        error: error instanceof Error ? error.message : "Erro ao importar quantidades.",
      });
    }
  }

  const productsByCode = useMemo(
    () => new Map(products.rows.map((product) => [product.code, product])),
    [products.rows],
  );

  const missingProducts = useMemo(
    () => orders.rows.filter((item) => !productsByCode.has(item.code)),
    [orders.rows, productsByCode],
  );

  const productsWithInvalidEan = useMemo(
    () => products.rows.filter((product) => !isValidEan13(product.ean)),
    [products.rows],
  );

  const labels = useMemo(() => {
    const result: Label[] = [];
    let labelNumber = 1;

    for (const item of orders.rows) {
      const product = productsByCode.get(item.code);

      if (!product || !isValidEan13(product.ean)) {
        continue;
      }

      for (let index = 0; index < item.quantity; index += 1) {
        result.push({ ...product, labelNumber });
        labelNumber += 1;
      }
    }

    return result;
  }, [orders.rows, productsByCode]);

  const canPrint = labels.length > 0;

  return (
    <main className="app">
      <section className="toolbar">
        <div>
          <p className="eyebrow">Gerador de etiquetas</p>
          <h1>Etiquetas EAN-13</h1>
        </div>
        <button type="button" disabled={!canPrint} onClick={() => window.print()}>
          Imprimir
        </button>
      </section>

      <section className="import-grid" aria-label="Importacao de planilhas">
        <label className="import-box">
          <span>Cadastro de produtos</span>
          <small>Colunas: codigo, descricao, aplicacao, codigo ean</small>
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleProductsFile} />
          {products.fileName && <strong>{products.fileName}</strong>}
        </label>

        <label className="import-box">
          <span>Quantidade por produto</span>
          <small>Colunas: codigo, quantidade</small>
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleOrdersFile} />
          {orders.fileName && <strong>{orders.fileName}</strong>}
        </label>
      </section>

      <section className="status-grid" aria-label="Resumo">
        <div>
          <span>Produtos</span>
          <strong>{products.rows.length}</strong>
        </div>
        <div>
          <span>Itens solicitados</span>
          <strong>{orders.rows.length}</strong>
        </div>
        <div>
          <span>Etiquetas geradas</span>
          <strong>{labels.length}</strong>
        </div>
      </section>

      {(products.error || orders.error || missingProducts.length > 0 || productsWithInvalidEan.length > 0) && (
        <section className="alerts" aria-label="Avisos">
          {products.error && <p>{products.error}</p>}
          {orders.error && <p>{orders.error}</p>}
          {missingProducts.length > 0 && (
            <p>
              Codigos nao encontrados no cadastro:{" "}
              {missingProducts.map((item) => item.code).join(", ")}
            </p>
          )}
          {productsWithInvalidEan.length > 0 && (
            <p>
              Produtos com EAN-13 invalido:{" "}
              {productsWithInvalidEan.map((product) => product.code).join(", ")}
            </p>
          )}
        </section>
      )}

      <section className="preview-header">
        <h2>Previa</h2>
        <p>{canPrint ? "Cada etiqueta sera impressa em uma pagina." : "Importe as duas planilhas."}</p>
      </section>

      <section className="label-stack" aria-label="Previa das etiquetas">
        {labels.map((label) => (
          <article className="label-page" key={`${label.code}-${label.labelNumber}`}>
            <div className="label-content">
              <p className="product-code">{label.code}</p>
              <p className="product-text">
                {label.description} {label.application}
              </p>
              <Barcode value={label.ean} />
              <p className="ean-number">{label.ean}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
