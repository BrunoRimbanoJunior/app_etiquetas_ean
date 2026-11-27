mod product_sync;
mod spreadsheet;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            spreadsheet::import_products,
            spreadsheet::import_orders,
            product_sync::load_cached_products,
            product_sync::refresh_products
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
