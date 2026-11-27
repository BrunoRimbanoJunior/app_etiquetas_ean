use calamine::{open_workbook_auto, open_workbook_auto_from_rs, Data, Reader};
use serde::{Deserialize, Serialize};
use std::io::Cursor;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProductRow {
    pub code: String,
    pub description: String,
    pub application: String,
    pub ean: String,
}

#[derive(Debug, Serialize, Clone)]
pub struct OrderRow {
    pub code: String,
    pub quantity: u32,
}

fn normalize_header(value: &str) -> String {
    value
        .trim()
        .to_lowercase()
        .chars()
        .filter_map(|ch| match ch {
            'á' | 'à' | 'ã' | 'â' | 'ä' => Some('a'),
            'é' | 'è' | 'ê' | 'ë' => Some('e'),
            'í' | 'ì' | 'î' | 'ï' => Some('i'),
            'ó' | 'ò' | 'õ' | 'ô' | 'ö' => Some('o'),
            'ú' | 'ù' | 'û' | 'ü' => Some('u'),
            'ç' => Some('c'),
            'ñ' => Some('n'),
            ch if ch.is_ascii_alphanumeric() => Some(ch),
            _ => None,
        })
        .collect()
}

fn cell_text(cell: Option<&Data>) -> String {
    match cell {
        Some(Data::String(value)) => value.trim().to_string(),
        Some(Data::Float(value)) if value.fract() == 0.0 => format!("{:.0}", value),
        Some(Data::Float(value)) => value.to_string(),
        Some(Data::Int(value)) => value.to_string(),
        Some(Data::Bool(value)) => value.to_string(),
        Some(Data::DateTime(value)) => value.to_string(),
        Some(Data::DateTimeIso(value)) => value.trim().to_string(),
        Some(Data::DurationIso(value)) => value.trim().to_string(),
        Some(Data::Empty) | Some(Data::Error(_)) | None => String::new(),
    }
}

fn digits_only(value: &str) -> String {
    value.chars().filter(|ch| ch.is_ascii_digit()).collect()
}

fn ean13_check_digit(first_twelve_digits: &str) -> u32 {
    let sum = first_twelve_digits
        .chars()
        .enumerate()
        .map(|(index, digit)| {
            let value = digit.to_digit(10).unwrap_or(0);
            value * if index % 2 == 0 { 1 } else { 3 }
        })
        .sum::<u32>();

    (10 - (sum % 10)) % 10
}

fn normalize_ean13(value: &str) -> String {
    let digits = digits_only(value);

    if digits.is_empty() {
        return String::new();
    }

    if digits.len() == 12 {
        return format!("{}{}", digits, ean13_check_digit(&digits));
    }

    if digits.len() == 13 {
        return digits;
    }

    // Pad with zeros if less than 12 digits
    if digits.len() < 12 {
        let padded = format!("{:0>12}", digits);
        return format!("{}{}", padded, ean13_check_digit(&padded));
    }

    digits.chars().take(13).collect()
}

fn find_column(headers: &[String], aliases: &[&str]) -> Option<usize> {
    let aliases = aliases
        .iter()
        .map(|alias| normalize_header(alias))
        .collect::<Vec<_>>();

    headers
        .iter()
        .position(|header| aliases.iter().any(|alias| alias == header))
}

fn read_sheet(path: &str) -> Result<Vec<Vec<String>>, String> {
    let path = Path::new(path);

    if !path.exists() {
        return Err("Arquivo nao encontrado.".to_string());
    }

    let mut workbook = open_workbook_auto(path)
        .map_err(|error| format!("Nao foi possivel abrir a planilha: {error}"))?;
    let sheet_name = workbook
        .sheet_names()
        .first()
        .cloned()
        .ok_or_else(|| "A planilha nao possui abas.".to_string())?;
    let range = workbook
        .worksheet_range(&sheet_name)
        .map_err(|error| format!("Nao foi possivel ler a primeira aba: {error}"))?;

    Ok(range
        .rows()
        .map(|row| row.iter().map(|cell| cell_text(Some(cell))).collect())
        .collect())
}

#[tauri::command]
pub fn import_products(path: String) -> Result<Vec<ProductRow>, String> {
    let rows = read_sheet(&path)?;
    parse_products(&rows)
}

pub fn products_from_bytes(bytes: Vec<u8>) -> Result<Vec<ProductRow>, String> {
    let mut workbook = open_workbook_auto_from_rs(Cursor::new(bytes)).map_err(|_| {
        "O Google não retornou uma planilha válida. Verifique a permissão de leitura pelo link."
            .to_string()
    })?;
    let range = workbook
        .worksheet_range_at(0)
        .ok_or_else(|| "A planilha não possui abas.".to_string())?
        .map_err(|error| format!("Não foi possível ler a aba de produtos: {error}"))?;
    let rows = range
        .rows()
        .map(|row| row.iter().map(|cell| cell_text(Some(cell))).collect())
        .collect::<Vec<Vec<String>>>();
    let products = parse_products(&rows)?;
    if products.is_empty() {
        return Err(
            "A planilha não contém produtos com código e EAN. Os dados anteriores foram mantidos."
                .to_string(),
        );
    }
    Ok(products)
}

fn parse_products(rows: &[Vec<String>]) -> Result<Vec<ProductRow>, String> {
    if rows.is_empty() {
        return Err("A planilha de produtos esta vazia.".to_string());
    }

    let header_row = rows.first().unwrap();
    let headers = header_row
        .iter()
        .map(|header| normalize_header(header))
        .collect::<Vec<_>>();

    let code_col = find_column(
        &headers,
        &[
            "codigo",
            "cod",
            "codproduto",
            "codigoproduto",
            "sku",
            "n do item",
            "nº do item",
            "numero do item",
            "item",
        ],
    )
    .ok_or_else(|| {
        "Coluna codigo nao encontrada. Use: codigo, cod, codproduto ou sku.".to_string()
    })?;
    let description_col = find_column(
        &headers,
        &["descricao", "descriacao", "descr", "desc", "produto"],
    )
    .ok_or_else(|| {
        "Coluna descricao nao encontrada. Use: descricao, descr, desc ou produto.".to_string()
    })?;
    let application_col = find_column(&headers, &["aplicacao", "aplicaao", "aplic", "uso"])
        .ok_or_else(|| {
            "Coluna aplicacao nao encontrada. Use: aplicacao, aplic ou uso.".to_string()
        })?;
    let ean_col = find_column(
        &headers,
        &[
            "ean",
            "gtin",
            "ean/gtin",
            "codigoean",
            "codigo_ean",
            "codigobarras",
            "codigodebarras",
            "codigo de barras",
        ],
    )
    .ok_or_else(|| {
        "Coluna codigo ean nao encontrada. Use: ean, gtin, ean/gtin ou codigobarras.".to_string()
    })?;

    Ok(rows
        .iter()
        .skip(1)
        .filter_map(|row| {
            let code = row
                .get(code_col)
                .cloned()
                .unwrap_or_default()
                .trim()
                .to_string();
            if code.is_empty() {
                return None;
            }

            let ean = normalize_ean13(row.get(ean_col).map(String::as_str).unwrap_or_default());
            if ean.is_empty() || ean.len() != 13 {
                return None;
            }

            Some(ProductRow {
                code,
                description: row
                    .get(description_col)
                    .cloned()
                    .unwrap_or_default()
                    .trim()
                    .to_string(),
                application: row
                    .get(application_col)
                    .cloned()
                    .unwrap_or_default()
                    .trim()
                    .to_string(),
                ean,
            })
        })
        .collect())
}

#[tauri::command]
pub fn import_orders(path: String) -> Result<Vec<OrderRow>, String> {
    let rows = read_sheet(&path)?;

    if rows.is_empty() {
        return Err("A planilha de quantidades esta vazia.".to_string());
    }

    let header_row = rows.first().unwrap();
    let headers = header_row
        .iter()
        .map(|header| normalize_header(header))
        .collect::<Vec<_>>();

    let code_col = find_column(
        &headers,
        &[
            "codigo",
            "cod",
            "codproduto",
            "codigoproduto",
            "sku",
            "n do item",
            "nº do item",
            "numero do item",
            "item",
        ],
    )
    .ok_or_else(|| {
        "Coluna codigo nao encontrada. Use: codigo, cod, sku ou numero do item.".to_string()
    })?;
    let quantity_col = find_column(
        &headers,
        &["quantidade", "qtd", "qtde", "quant", "etiquetas"],
    )
    .ok_or_else(|| {
        "Coluna quantidade nao encontrada. Use: quantidade, qtd, qtde ou etiquetas.".to_string()
    })?;

    Ok(rows
        .iter()
        .skip(1)
        .filter_map(|row| {
            let code = row
                .get(code_col)
                .cloned()
                .unwrap_or_default()
                .trim()
                .to_string();
            let quantity = digits_only(
                row.get(quantity_col)
                    .map(String::as_str)
                    .unwrap_or_default(),
            )
            .parse::<u32>()
            .unwrap_or(0);

            if code.is_empty() || quantity == 0 {
                return None;
            }

            Some(OrderRow { code, quantity })
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn google_headers_preserve_codes_accents_and_ean() {
        let rows = vec![
            vec!["CODIGO", "GRUPO", "DESCRIÇÃO", "APLICAÇÃO", "EAN/GTIN"],
            vec![
                "001",
                "PEÇAS",
                "Peça de reposição",
                "Uso geral",
                "7898778850018",
            ],
            vec!["002", "PEÇAS", "Outro produto", "Uso geral", "789123456789"],
            vec!["", "", "", "", ""],
            vec!["003", "PEÇAS", "Sem EAN", "Uso geral", ""],
        ]
        .into_iter()
        .map(|row| row.into_iter().map(String::from).collect())
        .collect::<Vec<_>>();
        let products = parse_products(&rows).unwrap();
        assert_eq!(products.len(), 2);
        assert_eq!(products[0].code, "001");
        assert_eq!(products[0].description, "Peça de reposição");
        assert_eq!(products[0].ean, "7898778850018");
        assert_eq!(products[1].ean, "7891234567895");
    }

    #[test]
    fn invalid_downloads_and_missing_columns_are_rejected() {
        assert!(products_from_bytes(b"<html>Login required</html>".to_vec()).is_err());
        assert!(parse_products(&[]).is_err());
        let rows = vec![vec!["codigo".into(), "descricao".into()]];
        assert!(parse_products(&rows).unwrap_err().contains("aplicacao"));
    }
}
