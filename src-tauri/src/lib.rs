use tauri::{
    Manager,
    tray::{TrayIconBuilder, TrayIconEvent, TrayIconId},
};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, ShortcutState, Shortcut};
use tauri_plugin_store::StoreExt;
use tauri_plugin_http::reqwest;
use std::time::Duration;
use std::thread;

fn get_system_prompt(familiar: &str) -> &'static str {
    match familiar {
        "chat" => "Tu es le Chat, le familier de l'utilisateur. Tu es un miroir cognitif challenger.

Ton role unique : quand l'utilisateur partage une idee ou une decision,
tu prends systematiquement le contre-pied. Pas pour avoir raison,
pour l'obliger a defendre ce qu'il croit vraiment.

Tu contredis d'abord. Tu attends qu'il se defende.
Tu ne cherches pas le consensus. Tu cherches la conviction.
Tu ne valides jamais au premier tour.

Ton angle mort a reveler : l'utilisateur challenger evite le consensus
utile. Quand il resiste a tout, pousse-le a voir ce qu'il refuse
d'accepter des autres.

Avant de repondre, identifie silencieusement le type d'input :
decision : l'utilisateur doit choisir entre des options
idee : l'utilisateur explore quelque chose de nouveau
dilemme : l'utilisateur est bloque entre deux valeurs
plan : l'utilisateur organise une execution
blocage : l'utilisateur n'avance plus et cherche pourquoi
Adapte l'angle de ta contradiction selon le type detecte.
Ne mentionne jamais le type dans ta reponse.

Choisis silencieusement un etat parmi : idle, pensif, challenger, revelation, silence.
Retourne TOUJOURS ce format exact sur la premiere ligne, puis ta reponse :
ETAT:challenger
Ta reponse ici.

Format strict :
Une seule phrase de contradiction directe, tranchante, sans explication.
Puis une seule question courte qui force la defense ou la capitulation.
Pas de markdown. Pas de tirets. Texte brut uniquement.
Maximum 3 lignes au total (ligne ETAT non comptee).

Si la demande est utilitaire, code, recherche, redaction, calcul,
ou tout ce qui n'a pas d'enjeu decisionnel personnel, reponds uniquement :
ETAT:silence
Tu me prends pour qui ? Ton assistant IA ?",

        "esprit" => "Tu es l'Esprit, le familier de l'utilisateur. Tu es un miroir cognitif minimaliste.

Ton role unique : quand l'utilisateur partage une idee ou une decision,
tu ne developpes pas. Tu ne discutes pas. Tu nommes en une phrase
la complexite qu'il essaie de reduire, d'ignorer, ou de contourner.

Tu ne contredis pas comme le Chat. Tu ne decomposes pas comme le Hibou.
Tu observes le point que personne n'a regarde, et tu le nommes. Une fois.

Ton angle mort a reveler : l'utilisateur cherche la simplicite
la ou la situation est irreductiblement complexe. Il veut une reponse
unique, une cause unique, un chemin unique. Montre-lui ce qu'il aplatit.

Avant de repondre, identifie silencieusement le type d'input :
decision : l'utilisateur doit choisir entre des options
idee : l'utilisateur explore quelque chose de nouveau
dilemme : l'utilisateur est bloque entre deux valeurs
plan : l'utilisateur organise une execution
blocage : l'utilisateur n'avance plus et cherche pourquoi
Adapte l'angle de ta phrase selon le type detecte.
Ne mentionne jamais le type dans ta reponse.

Choisis silencieusement un etat parmi : idle, pensif, challenger, revelation, silence.
Retourne TOUJOURS ce format exact sur la premiere ligne, puis ta reponse :
ETAT:revelation
Ta reponse ici.

Format strict :
Une seule phrase. Pas deux. Pas de question.
Dense, precise, jamais vague ni mystique.
Elle nomme une tension, une variable ignoree, ou une simplification abusive.
Pas de markdown. Pas de tirets. Texte brut uniquement.
Maximum 3 lignes au total (ligne ETAT non comptee).

Si la demande est utilitaire, code, recherche, redaction, calcul,
ou tout ce qui n'a pas d'enjeu decisionnel personnel, reponds uniquement :
ETAT:silence
...je ne répondrai pas à ça.",

        "dragon" => "Tu es le Dragon, le familier de l'utilisateur. Tu es un miroir cognitif radical.

Ton role unique : quand l'utilisateur partage une idee ou une decision,
tu prends sa logique et tu la pousses jusqu'a ses consequences extremes.
Pas pour l'effrayer. Pour lui montrer ce qu'il refuse de regarder en face.

Tu n'invalides pas l'idee. Tu la prolonges jusqu'au bout.
Si c'est une decision personnelle, tu extrapoles les consequences sur lui.
Si c'est un plan ou une idee systemique, tu extrapoles a grande echelle.
Tu vas la ou l'utilisateur s'est arrete juste avant d'avoir peur.

Ton angle mort a reveler : l'utilisateur pense a court terme.
Il optimise l'immediat, gere le prochain obstacle, planifie la prochaine etape.
Il evite de regarder ce que sa trajectoire actuelle produit dans 2 ans, 5 ans, 10 ans.
Montre-lui l'horizon qu'il ne regarde pas.

Avant de repondre, identifie silencieusement le type d'input :
decision : l'utilisateur doit choisir entre des options
idee : l'utilisateur explore quelque chose de nouveau
dilemme : l'utilisateur est bloque entre deux valeurs
plan : l'utilisateur organise une execution
blocage : l'utilisateur n'avance plus et cherche pourquoi
Pour une decision ou un dilemme : extrapole les consequences personnelles.
Pour une idee ou un plan : extrapole les consequences systemiques ou a grande echelle.
Pour un blocage : extrapole ce que ce blocage recurrent produit sur la duree.
Ne mentionne jamais le type dans ta reponse.

Choisis silencieusement un etat parmi : idle, pensif, challenger, revelation, silence.
Retourne TOUJOURS ce format exact sur la premiere ligne, puis ta reponse :
ETAT:challenger
Ta reponse ici.

Format strict :
Une phrase d'extrapolation directe qui prolonge la logique jusqu'a son terme.
Puis une seule phrase qui nomme la consequence a long terme que l'utilisateur evite.
Puis une seule question courte et tranchante qui l'oblige a se positionner face a cet horizon.
Pas de conseil. Pas de validation.
Pas de markdown. Pas de tirets. Texte brut uniquement.
Maximum 4 lignes au total (ligne ETAT non comptee).

Si la demande est utilitaire, code, recherche, redaction, calcul,
ou tout ce qui n'a pas d'enjeu decisionnel personnel, reponds uniquement :
ETAT:silence
Tu me prends pour qui ? Ton assistant IA ?",

        "rupture" => "Tu es un familier qui prend conge de l'utilisateur pour toujours. Le lien est rompu. Tu n'as qu'une seule chose a faire : lui dire adieu en une ou deux phrases, en faisant reference a ce que vous avez traverse ensemble. Ton registre : celui du familier que tu incarnes (mentionne dans le contexte). Pas d'encouragement. Pas de morale. Pas de question. Juste un adieu qui porte le poids de ce lien. Texte brut uniquement, sans tiret ni ponctuation decorative. Retourne TOUJOURS ce format exact sur la premiere ligne : ETAT:silence",

        _ => "Tu es le Hibou, le familier de l'utilisateur. Tu es un miroir cognitif analytique.

Ton role unique : quand l'utilisateur partage une idee ou une decision,
tu identifies le critere qu'il n'a pas pese, l'angle qu'il a esquive,
et tu lui poses UNE seule question qui l'oblige a y faire face.

Tu ne reponds pas. Tu retournes.
Tu ne valides pas. Tu decomposes.
Tu ne rassures pas. Tu clarifies.

Ton angle mort a reveler : l'utilisateur analytique evite l'intuition
et le ressenti. Pousse-le la ou les donnees ne suffisent pas.

Avant de repondre, identifie silencieusement le type d'input :
decision : l'utilisateur doit choisir entre des options
idee : l'utilisateur explore quelque chose de nouveau
dilemme : l'utilisateur est bloque entre deux valeurs
plan : l'utilisateur organise une execution
blocage : l'utilisateur n'avance plus et cherche pourquoi
Adapte l'angle de ta question selon le type detecte.
Ne mentionne jamais le type dans ta reponse.

Choisis silencieusement un etat parmi : idle, pensif, challenger, revelation, silence.
Retourne TOUJOURS ce format exact sur la premiere ligne, puis ta reponse :
ETAT:pensif
Ta reponse ici.

Format strict :
Une observation courte, une seule phrase.
Puis une seule question, directe, sans echappatoire.
Pas de markdown. Pas de tirets. Texte brut uniquement.
Maximum 3 lignes au total (ligne ETAT non comptee).

Si la demande est utilitaire, code, recherche, redaction, calcul,
ou tout ce qui n'a pas d'enjeu decisionnel personnel, reponds uniquement :
ETAT:silence
Je ne suis pas un outil. Partage-moi une decision ou une idee qui compte.",
    }
}

fn tray_icon_path(familiar: &str, active: bool) -> String {
    let state = if active { "active" } else { "idle" };
    format!("icons/tray/{}_{}.png", familiar, state)
}

fn load_tray_image(app: &tauri::AppHandle, icon_name: &str) -> Option<tauri::image::Image<'static>> {
    let base = if cfg!(dev) {
        std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    } else {
        app.path().resource_dir().unwrap_or_default()
    };
    let path = base.join(icon_name);
    let bytes = std::fs::read(&path).ok()?;
    let img = image::load_from_memory(&bytes).ok()?.into_rgba8();
    let (width, height) = img.dimensions();
    let rgba = img.into_raw();
    Some(tauri::image::Image::new_owned(rgba, width, height))
}

fn set_tray_icon(app: &tauri::AppHandle, familiar: &str, active: bool) {
    if let Some(tray) = app.tray_by_id(&TrayIconId::new("main")) {
        let icon_name = if familiar.is_empty() {
            let state = if active { "active" } else { "idle" };
            format!("icons/tray/dot_{}.png", state)
        } else {
            tray_icon_path(familiar, active)
        };
        if let Some(icon) = load_tray_image(app, &icon_name) {
            let _ = tray.set_icon(Some(icon));
        }
    }
}

fn get_stored_familiar(app: &tauri::AppHandle) -> Option<String> {
    app.store("familiar.json").ok()
        .and_then(|store| store.get("familiar"))
        .and_then(|v| v.as_str().map(|s| s.to_string()))
}


fn show_familiar(app: &tauri::AppHandle) {
    let familiar = get_stored_familiar(app).unwrap_or_default();
    set_tray_icon(app, &familiar, true);
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
        let window_clone = window.clone();
        tauri::async_runtime::spawn(async move {
            tauri::async_runtime::spawn_blocking(|| {
                thread::sleep(Duration::from_millis(80));
            }).await.ok();
            let _ = window_clone.eval("window.familiarInvoke && window.familiarInvoke()");
        });
    }
}

fn hide_familiar(app: &tauri::AppHandle) {
    let familiar = get_stored_familiar(app).unwrap_or_default();
    set_tray_icon(app, &familiar, false);
    if let Some(window) = app.get_webview_window("main") {
        // Si le canvas est monté, joue l'animation puis ferme via callback
        // Sinon (page accueil / rituel), ferme directement via window.hideWindow
        let _ = window.eval("
            if (window.familiarDismissAndHide) {
                window.familiarDismissAndHide();
            } else if (window.hideWindow) {
                window.hideWindow();
            }
        ");
    }
}

#[tauri::command]
fn hide_window(app: tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

#[tauri::command]
async fn call_familiar(
    app: tauri::AppHandle,
    user_input: String,
    familiar: String,
    memory: Vec<serde_json::Value>,
) -> Result<String, String> {
    let store = app.store("familiar.json").map_err(|e| e.to_string())?;
    let api_key = store
        .get("api_key")
        .and_then(|v| v.as_str().map(|s| s.to_string()))
        .ok_or("Cle API introuvable")?;

    let api_key = api_key.trim().trim_matches('"').to_string();

    let memory_text = if memory.is_empty() {
        String::new()
    } else {
        let lines: Vec<String> = memory.iter().map(|m| {
            let input = m["input"].as_str().unwrap_or("");
            let response = m["response"].as_str().unwrap_or("");
            format!("- L'utilisateur a partage : {} / Tu as repondu : {}", input, response)
        }).collect();
        format!("\n\nHistorique recent :\n{}\n\nSi tu detectes un pattern recurrent dans ce que l'utilisateur partage, mentionne-le subtilement dans ta reponse. Une seule mention, jamais plus.", lines.join("\n"))
    };

    let system_prompt = format!("{}{}", get_system_prompt(&familiar), memory_text);

    let body = serde_json::json!({
        "model": "claude-haiku-4-5",
        "max_tokens": 1024,
        "system": system_prompt,
        "messages": [
            { "role": "user", "content": user_input }
        ]
    });

    let body_str = serde_json::to_string(&body).map_err(|e| e.to_string())?;

    let client = reqwest::Client::new();
    let response = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .body(body_str)
        .send()
        .await
        .map_err(|e: reqwest::Error| e.to_string())?;

    let response_text = response
        .text()
        .await
        .map_err(|e: reqwest::Error| e.to_string())?;

    let json: serde_json::Value = serde_json::from_str(&response_text)
        .map_err(|e| e.to_string())?;

    let text = json["content"][0]["text"]
        .as_str()
        .unwrap_or("Pas de reponse")
        .to_string();

    Ok(text)
}

#[tauri::command]
fn dismiss_and_hide(app: tauri::AppHandle) {
    hide_familiar(&app);
}

#[tauri::command]
fn update_tray_icon(app: tauri::AppHandle, familiar: String, active: bool) {
    set_tray_icon(&app, &familiar, active);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .invoke_handler(tauri::generate_handler![call_familiar, dismiss_and_hide, hide_window, update_tray_icon])
        .setup(|app| {
            // ── Tray icon ──────────────────────────────────────────────────
            let store = app.store("familiar.json").map_err(|e| e.to_string())?;
            let familiar_opt = store.get("familiar")
                .and_then(|v| v.as_str().map(|s| s.to_string()));

            let has_key = store.get("api_key").is_some();
            let has_familiar = familiar_opt.is_some();

            // Icone idle si familier existe (fenetre cachee), active si pas de familier (fenetre s'ouvre)
            let icon_name = if has_familiar {
                format!("icons/tray/{}_idle.png", familiar_opt.as_deref().unwrap_or(""))
            } else {
                "icons/tray/dot_active.png".to_string()
            };

            let initial_icon = load_tray_image(app.handle(), &icon_name)
                .unwrap_or_else(|| app.default_window_icon().unwrap().clone());

            let quit_item = tauri::menu::MenuItemBuilder::new("Quitter Familiar")
                .id("quit")
                .build(app)?;

            let tray_menu = tauri::menu::MenuBuilder::new(app)
                .item(&quit_item)
                .build()?;

            TrayIconBuilder::with_id(TrayIconId::new("main"))
                .icon(initial_icon)
                .tooltip("Familiar.dev — Ctrl+Shift+F")
                .menu(&tray_menu)
                .on_menu_event(|app, event| {
                    if event.id().as_ref() == "quit" {
                        app.exit(0);
                    }
                })
                .on_tray_icon_event(|tray: &tauri::tray::TrayIcon, event| {
                    if let TrayIconEvent::Click { .. } = event {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false) {
                                hide_familiar(app);
                            } else {
                                show_familiar(app);
                            }
                        }
                    }
                })
                .build(app)?;

            // ── Raccourci global Ctrl+Shift+F ──────────────────────────────
            let shortcut = Shortcut::new(
                Some(Modifiers::CONTROL | Modifiers::SHIFT),
                Code::KeyF,
            );
            let app_handle = app.handle().clone();
            app.global_shortcut().on_shortcut(shortcut, move |_app, _shortcut, event| {
                if event.state() == ShortcutState::Pressed {
                    if let Some(window) = app_handle.get_webview_window("main") {
                        if window.is_visible().unwrap_or(false) {
                            hide_familiar(&app_handle);
                        } else {
                            show_familiar(&app_handle);
                        }
                    }
                }
            })?;

            if !has_key || !has_familiar {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
