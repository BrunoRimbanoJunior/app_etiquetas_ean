import { useMemo, useState, type FormEvent } from "react";
import type { OrderItem } from "../types";

type OrderItemsInputProps = {
  fileName: string;
  rows: OrderItem[];
  error: string;
  isLoading?: boolean;
  onSelectFile: () => void;
  onManualRowsChange: (rows: OrderItem[]) => void;
};

function mergeOrderItem(rows: OrderItem[], item: OrderItem) {
  const existingIndex = rows.findIndex((row) => row.code === item.code);

  if (existingIndex === -1) {
    return [...rows, item];
  }

  return rows.map((row, index) =>
    index === existingIndex
      ? { ...row, quantity: row.quantity + item.quantity }
      : row,
  );
}

export function OrderItemsInput({
  fileName,
  rows,
  error,
  isLoading = false,
  onSelectFile,
  onManualRowsChange,
}: OrderItemsInputProps) {
  const [manualCode, setManualCode] = useState("");
  const [manualQuantity, setManualQuantity] = useState("1");
  const [manualError, setManualError] = useState("");

  const totalQuantity = useMemo(
    () => rows.reduce((total, item) => total + item.quantity, 0),
    [rows],
  );

  function addManualItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const code = manualCode.trim();
    const quantity = Number(manualQuantity);

    if (!code) {
      setManualError("Informe o codigo do item.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setManualError("Informe uma quantidade inteira maior que zero.");
      return;
    }

    onManualRowsChange(mergeOrderItem(rows, { code, quantity }));
    setManualCode("");
    setManualQuantity("1");
    setManualError("");
  }

  function removeItem(indexToRemove: number) {
    onManualRowsChange(rows.filter((_, index) => index !== indexToRemove));
  }

  return (
    <div className={`order-input ${error ? "error" : rows.length > 0 ? "loaded" : ""}`}>
      <div className="order-input-header">
        <h3>Pedidos</h3>
        <p>Use uma planilha ou digite codigo e quantidade manualmente.</p>
      </div>

      <div className="order-input-section">
        <button type="button" onClick={onSelectFile} disabled={isLoading}>
          {isLoading ? "Carregando..." : "Selecionar planilha"}
        </button>

        {fileName && (
          <div className="file-status">
            <p className="file-status-title">Arquivo selecionado</p>
            <p className="file-status-name">{fileName}</p>
          </div>
        )}
      </div>

      <form className="manual-order-form" onSubmit={addManualItem}>
        <label>
          <span>Codigo</span>
          <input
            type="text"
            value={manualCode}
            onChange={(event) => setManualCode(event.target.value)}
            placeholder="Ex.: PROD-001"
            autoComplete="off"
          />
        </label>

        <label>
          <span>Quantidade</span>
          <input
            type="number"
            min={1}
            step={1}
            value={manualQuantity}
            onChange={(event) => setManualQuantity(event.target.value)}
          />
        </label>

        <button type="submit">Adicionar</button>
      </form>

      {(manualError || error) && (
        <div className="order-input-error">
          <p>{manualError || error}</p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="order-items">
          <div className="order-items-summary">
            <span>
              {rows.length} item{rows.length !== 1 ? "s" : ""} - {totalQuantity} etiqueta
              {totalQuantity !== 1 ? "s" : ""}
            </span>
            <button type="button" className="secondary-button" onClick={() => onManualRowsChange([])}>
              Limpar
            </button>
          </div>

          <div className="order-items-table" role="table" aria-label="Itens do pedido">
            <div className="order-items-row order-items-head" role="row">
              <span role="columnheader">Codigo</span>
              <span role="columnheader">Qtd.</span>
              <span role="columnheader">Acao</span>
            </div>

            {rows.map((item, index) => (
              <div className="order-items-row" role="row" key={`${item.code}-${index}`}>
                <span role="cell">{item.code}</span>
                <span role="cell">{item.quantity}</span>
                <button type="button" className="link-button" onClick={() => removeItem(index)}>
                  Remover
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
