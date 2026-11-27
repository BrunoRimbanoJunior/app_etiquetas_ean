use crate::spreadsheet::{products_from_bytes, ProductRow};
use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::Path,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::Manager;

const SOURCE_URL: &str = "https://docs.google.com/spreadsheets/d/1niwSFhcEdQNmf90mDVd0OAcrO2Ukc8xX/export?format=xlsx&gid=1189902195";
const CACHE_NAME: &str = "products-google-1189902195.json";

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProductData {
    rows: Vec<ProductRow>,
    updated_at: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    warning: Option<String>,
}

fn read_cache(path: &Path) -> Result<Option<ProductData>, String> {
    let bytes = match fs::read(path) {
        Ok(bytes) => bytes,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(format!("Não foi possível ler os dados salvos: {error}")),
    };
    let data: ProductData = serde_json::from_slice(&bytes)
        .map_err(|error| format!("Os dados salvos estão inválidos: {error}"))?;
    if data.rows.is_empty() {
        return Ok(None);
    }
    Ok(Some(data))
}

fn write_cache(path: &Path, data: &ProductData) -> Result<(), String> {
    let bytes = serde_json::to_vec(data).map_err(|error| error.to_string())?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    }
    // Write completely before replacing the last successful version.
    let temporary = path.with_extension("tmp");
    fs::write(&temporary, bytes).map_err(|error| error.to_string())?;
    fs::rename(temporary, path).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn load_cached_products(app: tauri::AppHandle) -> Result<Option<ProductData>, String> {
    let path = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join(CACHE_NAME);
    read_cache(&path)
}

async fn download_products() -> Result<Vec<u8>, String> {
    let client = reqwest::Client::builder()
        .connect_timeout(Duration::from_secs(10))
        .timeout(Duration::from_secs(45))
        .build()
        .map_err(|error| format!("Não foi possível iniciar a atualização: {error}"))?;
    let response = client.get(SOURCE_URL)
        .header(reqwest::header::CACHE_CONTROL, "no-cache, no-store")
        .send().await
        .map_err(|error| format!("Não foi possível atualizar pelo Google. Verifique a conexão com a internet. {error}"))?;
    let status = response.status();
    if status == reqwest::StatusCode::UNAUTHORIZED || status == reqwest::StatusCode::FORBIDDEN {
        return Err("Acesso à planilha negado. Verifique se o compartilhamento permite leitura para qualquer pessoa com o link.".to_string());
    }
    if !status.is_success() {
        return Err(format!(
            "O Google não disponibilizou a planilha (HTTP {status}). Tente atualizar novamente."
        ));
    }
    response
        .bytes()
        .await
        .map(|bytes| bytes.to_vec())
        .map_err(|error| format!("Não foi possível baixar a planilha: {error}"))
}

#[tauri::command]
pub async fn refresh_products(app: tauri::AppHandle) -> Result<ProductData, String> {
    let bytes = download_products().await?;
    // Parsing and disk access run outside the UI and async executor threads.
    tauri::async_runtime::spawn_blocking(move || {
        let rows = products_from_bytes(bytes)?;
        let updated_at = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|error| error.to_string())?
            .as_millis() as u64;
        let mut data = ProductData {
            rows,
            updated_at,
            warning: None,
        };
        let save_result = app
            .path()
            .app_data_dir()
            .map_err(|error| error.to_string())
            .and_then(|directory| write_cache(&directory.join(CACHE_NAME), &data));
        if let Err(error) = save_result {
            data.warning = Some(format!(
                "Dados atualizados, mas não foi possível salvá-los para uso offline: {error}"
            ));
        }
        Ok(data)
    })
    .await
    .map_err(|error| format!("Falha ao processar os produtos: {error}"))?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cache_survives_replacement_and_reports_corruption() {
        let directory = std::env::temp_dir().join(format!(
            "etiquetas-cache-{}-{}",
            std::process::id(),
            SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let path = directory.join(CACHE_NAME);
        assert!(read_cache(&path).unwrap().is_none());
        let mut data = ProductData {
            rows: vec![ProductRow {
                code: "001".into(),
                description: "Peça".into(),
                application: "Uso geral".into(),
                ean: "7898778850018".into(),
            }],
            updated_at: 1000,
            warning: None,
        };
        write_cache(&path, &data).unwrap();
        data.updated_at = 2000;
        write_cache(&path, &data).unwrap();
        let cached = read_cache(&path).unwrap().unwrap();
        assert_eq!(cached.updated_at, 2000);
        assert_eq!(cached.rows[0].code, "001");
        fs::write(&path, "invalid json").unwrap();
        assert!(read_cache(&path).is_err());
        fs::remove_file(path).unwrap();
        fs::remove_dir(directory).unwrap();
    }

    #[test]
    #[ignore = "Requires internet access to the configured Google spreadsheet"]
    fn live_google_download() {
        tauri::async_runtime::block_on(async {
            let rows = products_from_bytes(download_products().await.unwrap()).unwrap();
            assert!(rows.len() > 100);
            let first = &rows[0];
            assert_eq!(first.code, "1211042101");
            assert_eq!(first.description, "RETROVISOR LD CR");
            assert_eq!(first.application, "ASTRA 93/95");
            assert_eq!(first.ean, "7898778850018");
            println!("Google: {} produtos importados", rows.len());
        });
    }
}
