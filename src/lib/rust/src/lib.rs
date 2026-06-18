use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn fast_similarity_search(query: &str, candidates: &str) -> String {
    // This is where the fastest Rust-based semantic or fuzzy search logic would live
    // For now, it's a high-performance placeholder
    format!("Rust processed search for: {}", query)
}

#[wasm_bindgen]
pub fn calculate_cosine_similarity(v1: &[f32], v2: &[f32]) -> f32 {
    let dot_product: f32 = v1.iter().zip(v2.iter()).map(|(a, b)| a * b).sum();
    let norm_v1: f32 = v1.iter().map(|a| a * a).sum::<f32>().sqrt();
    let norm_v2: f32 = v2.iter().map(|a| a * a).sum::<f32>().sqrt();
    dot_product / (norm_v1 * norm_v2)
}
