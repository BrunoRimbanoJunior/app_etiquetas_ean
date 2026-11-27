import { useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { ToolsMenu } from "./components/ToolsMenu";
import { useProductSync } from "./hooks/useProductSync";
import { LabelEditor } from "./components/LabelEditor";
import { LabelPreview } from "./components/LabelPreview";
import { OrderItemsInput } from "./components/OrderItemsInput";
import { isValidEan13 } from "./lib/ean13";
import type { ImportState, Label, LabelSettings, OrderItem } from "./types";
import "./App.css";

const emptyOrders: ImportState<OrderItem> = {
  fileName: "",
  rows: [],
  error: "",
};

const defaultLabelSettings: LabelSettings = {
  codeFontSize: 13,
  textFontSize: 10,
  eanFontSize: 10,
  barcodeHeight: 56,
  barcodeWidth: 2,
  contentWidth: 360,
  topPadding: 0,
  showProductCode: true,
  showEanNumber: true,
};

const sampleLabel: Label = {
  code: "PROD-001",
  description: "PRODUTO EXEMPLO",
  application: "USO GERAL",
  ean: "7891234567895",
  labelNumber: 1,
};

function fileNameFromPath(path: string) {
  return path.split(/[\\/]/).pop() || path;
}

async function chooseSpreadsheet() {
  const selected = await open({
    multiple: false,
    filters: [{ name: "Planilhas Excel", extensions: ["xlsx", "xls", "xlsm"] }],
  });

  return typeof selected === "string" ? selected : "";
}

function App() {
  const products = useProductSync();
  const [orders, setOrders] = useState<ImportState<OrderItem>>(emptyOrders);
  const [settings, setSettings] = useState<LabelSettings>(defaultLabelSettings);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  async function selectOrdersFile() {
    const path = await chooseSpreadsheet();
    if (!path) return;

    setIsLoadingOrders(true);
    try {
      const rows = await invoke<OrderItem[]>("import_orders", { path });
      setOrders({ fileName: fileNameFromPath(path), rows, error: "" });
    } catch (error) {
      setOrders({
        fileName: fileNameFromPath(path),
        rows: [],
        error: String(error || "Erro ao importar quantidades."),
      });
    } finally {
      setIsLoadingOrders(false);
    }
  }

  function updateManualOrders(rows: OrderItem[]) {
    setOrders({ fileName: "", rows, error: "" });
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
  const hasErrors = missingProducts.length > 0 || productsWithInvalidEan.length > 0;

  return (
    <main className="app">
      <section className="toolbar">
        <div>
          <p className="eyebrow">Gerador de Etiquetas</p>
          <h1>EAN-13</h1>
        </div>
        <div className="toolbar-actions">
          <ToolsMenu isUpdating={products.isLoading} onRefresh={() => void products.refresh()} />
          <button
            type="button"
            disabled={!canPrint}
            onClick={() => window.print()}
            className="print-button"
          >
            🖨️ Imprimir
          </button>
        </div>
      </section>

      <section className="import-grid" aria-label="Dados de produtos e pedidos">
        <section className={`product-source ${products.error ? "error" : ""}`} aria-label="Cadastro de Produtos" aria-busy={products.isLoading}>
          <h3>Cadastro de Produtos</h3>
          <p>Atualização automática pela planilha Google ao abrir o aplicativo.</p>
          <div className="product-sync-status" role="status" aria-live="polite">
            <strong>{products.isLoading ? "Atualizando dados…" : products.error ? "Atualização não concluída" : "Dados atualizados"}</strong>
            <span>{products.rows.length} produto(s) disponível(is)</span>
            {products.updatedAt && (
              <span>Última atualização: {new Date(products.updatedAt).toLocaleString("pt-BR")}</span>
            )}
          </div>
          <p className="sync-help">Para atualizar agora, use Ferramentas → Atualizar Dados.</p>
          {products.error && (
            <div className="order-input-error" role="alert">
              <p>{products.error}</p>
              <p>{products.rows.length > 0 ? "Você pode continuar usando os últimos dados carregados." : "Conecte-se à internet e use Atualizar Dados para carregar o cadastro."}</p>
            </div>
          )}
          {products.warning && <p className="sync-warning" role="alert">{products.warning}</p>}
        </section>
        <OrderItemsInput
          fileName={orders.fileName}
          rows={orders.rows}
          error={orders.error}
          onSelectFile={selectOrdersFile}
          onManualRowsChange={updateManualOrders}
          isLoading={isLoadingOrders}
        />
      </section>

      <LabelEditor settings={settings} previewLabel={labels[0] ?? sampleLabel} onChange={setSettings} />

      <section className="stats-grid" aria-label="Resumo de dados">
        <div className="stat-card">
          <span className="stat-label">Produtos Importados</span>
          <strong className="stat-value">{products.rows.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Itens no Pedido</span>
          <strong className="stat-value">{orders.rows.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Etiquetas a Gerar</span>
          <strong className="stat-value">{labels.length}</strong>
        </div>
      </section>

      {hasErrors && (
        <section className="alerts" aria-label="Avisos e Erros">
          {missingProducts.length > 0 && (
            <div className="alert alert-warning">
              <strong>⚠️ Códigos não encontrados:</strong>
              <p>{missingProducts.map((item) => item.code).join(", ")}</p>
            </div>
          )}
          {productsWithInvalidEan.length > 0 && (
            <div className="alert alert-error">
              <strong>❌ EAN-13 inválido:</strong>
              <p>{productsWithInvalidEan.map((product) => product.code).join(", ")}</p>
            </div>
          )}
        </section>
      )}

      {canPrint && (
        <section className="preview-section">
          <div className="preview-header">
            <h2>Prévia de Impressão</h2>
            <p>Total: {labels.length} etiqueta(s) - Cada etiqueta será impressa em uma página</p>
          </div>

          <section className="label-stack" aria-label="Prévia das etiquetas">
            {labels.map((label) => (
              <LabelPreview key={`${label.code}-${label.labelNumber}`} label={label} settings={settings} />
            ))}
          </section>
        </section>
      )}

      {!canPrint && (products.rows.length === 0 || orders.rows.length === 0) && (
        <section className="empty-state">
          <div className="empty-state-content">
            <p className="empty-state-icon">📋</p>
            <h3>Pronto para gerar etiquetas?</h3>
            <p>{products.rows.length > 0 ? "Informe os itens por planilha ou digitação manual para gerar as etiquetas." : "Aguarde o cadastro do Google e informe os itens por planilha ou digitação manual."}</p>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
