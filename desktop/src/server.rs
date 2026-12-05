use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::thread;

pub fn resolve_dist_dir(explicit: Option<&Path>) -> Option<PathBuf> {
    if let Some(p) = explicit {
        if p.is_dir() {
            return Some(p.to_path_buf());
        }
    }

    let mut candidates = vec![PathBuf::from("dist"), PathBuf::from("../dist")];
    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            candidates.push(parent.join("dist"));
            candidates.push(parent.join("../dist"));
            candidates.push(parent.join("../../dist"));
            candidates.push(parent.join("../../../dist"));
        }
    }

    candidates.into_iter().find(|p| p.join("index.html").is_file())
}

pub fn sanitize_request_path(raw: &str) -> Option<PathBuf> {
    let without_query = raw.split('?').next().unwrap_or(raw);
    let trimmed = without_query.trim_start_matches('/');
    let rel = if trimmed.is_empty() {
        "index.html"
    } else {
        trimmed
    };

    if rel.contains("..") || rel.contains('\\') || rel.to_ascii_lowercase().contains("%2e") {
        return None;
    }

    let mut clean = PathBuf::new();
    for comp in Path::new(rel).components() {
        match comp {
            Component::Normal(seg) => clean.push(seg),
            Component::CurDir => {}
            _ => return None,
        }
    }
    Some(clean)
}

pub fn mime_type(path: &Path) -> &'static str {
    match path.extension().and_then(|e| e.to_str()).unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "js" | "mjs" => "application/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" | "map" => "application/json; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "wav" => "audio/wav",
        "vtt" => "text/vtt; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn write_response(
    stream: &mut TcpStream,
    status: &str,
    content_type: &str,
    body: &[u8],
) -> std::io::Result<()> {
    let header = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {content_type}\r\nContent-Length: {}\r\nConnection: close\r\nCache-Control: no-cache\r\n\r\n",
        body.len()
    );
    stream.write_all(header.as_bytes())?;
    stream.write_all(body)?;
    stream.flush()
}

fn handle_client(mut stream: TcpStream, dist_dir: &Path) {
    let mut buf = [0u8; 4096];
    let n = match stream.read(&mut buf) {
        Ok(n) if n > 0 => n,
        _ => return,
    };
    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let target = parts.next().unwrap_or("/");

    if method != "GET" && method != "HEAD" {
        let _ = write_response(&mut stream, "405 Method Not Allowed", "text/plain", b"Method Not Allowed");
        return;
    }

    if target == "/api/health" {
        let payload = br#"{"ok":true,"engine":"ebookcraft-desktop","version":"0.1.0"}"#;
        let _ = write_response(&mut stream, "200 OK", "application/json; charset=utf-8", payload);
        return;
    }

    let Some(rel_path) = sanitize_request_path(target) else {
        let _ = write_response(&mut stream, "400 Bad Request", "text/plain", b"Invalid path");
        return;
    };

    let candidate = dist_dir.join(&rel_path);
    let resolved = if candidate.is_file() {
        candidate
    } else {
        dist_dir.join("index.html")
    };

    match fs::read(&resolved) {
        Ok(bytes) => {
            let body = if method == "HEAD" { &[][..] } else { &bytes[..] };
            let _ = write_response(&mut stream, "200 OK", mime_type(&resolved), body);
        }
        Err(_) => {
            let _ = write_response(&mut stream, "404 Not Found", "text/plain", b"Not Found");
        }
    }
}

pub fn launch_native_window(url: &str) {
    #[cfg(target_os = "linux")]
    {
        for bin in ["google-chrome", "chromium", "chromium-browser", "brave-browser"] {
            if Command::new(bin).arg(format!("--app={url}")).spawn().is_ok() {
                return;
            }
        }
        let _ = Command::new("xdg-open").arg(url).spawn();
    }

    #[cfg(target_os = "macos")]
    {
        let app_flag = format!("--app={url}");
        if Command::new("open")
            .args(["-na", "Google Chrome", "--args", &app_flag])
            .spawn()
            .is_err()
        {
            let _ = Command::new("open").arg(url).spawn();
        }
    }

    #[cfg(target_os = "windows")]
    {
        if Command::new("cmd")
            .args(["/C", "start", "msedge", &format!("--app={url}")])
            .spawn()
            .is_err()
        {
            let _ = Command::new("cmd").args(["/C", "start", "", url]).spawn();
        }
    }
}

pub fn serve_loopback(dist_dir: PathBuf, port: u16, launch_app: bool) -> std::io::Result<()> {
    let listener = TcpListener::bind(("127.0.0.1", port))?;
    let bound_port = listener.local_addr()?.port();
    let url = format!("http://127.0.0.1:{bound_port}/");

    println!("Ebookcraft Desktop serving {} at {}", dist_dir.display(), url);

    if launch_app {
        launch_native_window(&url);
    }

    for stream in listener.incoming().flatten() {
        let root = dist_dir.clone();
        thread::spawn(move || {
            handle_client(stream, &root);
        });
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_path_traversal_and_maps_mime_types() {
        assert_eq!(sanitize_request_path("/"), Some(PathBuf::from("index.html")));
        assert_eq!(
            sanitize_request_path("/assets/index.js?v=1"),
            Some(PathBuf::from("assets/index.js"))
        );
        assert_eq!(sanitize_request_path("/../../etc/passwd"), None);
        assert_eq!(sanitize_request_path("/%2e%2e/secret"), None);

        assert_eq!(
            mime_type(Path::new("app.js")),
            "application/javascript; charset=utf-8"
        );
        assert_eq!(mime_type(Path::new("audio.wav")), "audio/wav");
    }
}
