mod segmenter;
mod server;
mod wav;

use std::env;
use std::fs;
use std::path::PathBuf;
use std::process;

fn print_help() {
    println!(
        "ebookcraft-desktop v0.1.0\n\n\
         USAGE:\n\
           ebookcraft-desktop [serve] [--dist <DIR>] [--port <PORT>] [--headless]\n\
           ebookcraft-desktop convert <INPUT.txt|md> --out <OUT_DIR> [--wpm <N>]\n\
           ebookcraft-desktop --help | --version\n\n\
         SUBCOMMANDS:\n\
           serve     Serve the built Ebookcraft dist/ bundle on 127.0.0.1 and launch desktop window\n\
           convert   Segment a manuscript and export WAV + WebVTT + SRT + JSON natively in Rust"
    );
}

fn run_convert(args: &[String]) -> Result<(), String> {
    if args.is_empty() {
        return Err("Missing input manuscript path. Usage: convert <file.txt|md> --out <dir>".into());
    }

    let input_path = PathBuf::from(&args[0]);
    let mut out_dir = PathBuf::from("ebookcraft-out");
    let mut wpm: u32 = 150;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                i += 1;
                out_dir = PathBuf::from(args.get(i).ok_or("Missing value for --out")?);
            }
            "--wpm" => {
                i += 1;
                let val = args.get(i).ok_or("Missing value for --wpm")?;
                wpm = val.parse().map_err(|_| format!("Invalid --wpm: {val}"))?;
            }
            other => return Err(format!("Unknown argument: {other}")),
        }
        i += 1;
    }

    let raw_text = fs::read_to_string(&input_path)
        .map_err(|e| format!("Failed to read {}: {e}", input_path.display()))?;
    let title = input_path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Audiobook");

    let project = segmenter::parse_manuscript_and_segment(title, &raw_text, wpm);
    let wav_bytes = wav::synthesize_aligned_wav(&project.words, project.total_duration_ms, 22050);

    fs::create_dir_all(&out_dir)
        .map_err(|e| format!("Failed to create {}: {e}", out_dir.display()))?;

    fs::write(out_dir.join("chapter.wav"), &wav_bytes)
        .map_err(|e| format!("Failed to write WAV: {e}"))?;
    fs::write(out_dir.join("chapter.vtt"), segmenter::to_webvtt(&project))
        .map_err(|e| format!("Failed to write WebVTT: {e}"))?;
    fs::write(out_dir.join("chapter.srt"), segmenter::to_srt(&project))
        .map_err(|e| format!("Failed to write SRT: {e}"))?;
    fs::write(out_dir.join("project.json"), segmenter::to_json(&project))
        .map_err(|e| format!("Failed to write JSON: {e}"))?;

    println!(
        "Converted '{}' -> {} ({} segments, {} words, {} bytes WAV)",
        project.title,
        out_dir.display(),
        project.segments.len(),
        project.words.len(),
        wav_bytes.len()
    );
    Ok(())
}

fn run_serve(args: &[String]) -> Result<(), String> {
    let mut dist_override: Option<PathBuf> = None;
    let mut port: u16 = 0;
    let mut launch_app = true;

    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--dist" => {
                i += 1;
                dist_override = Some(PathBuf::from(args.get(i).ok_or("Missing value for --dist")?));
            }
            "--port" => {
                i += 1;
                let val = args.get(i).ok_or("Missing value for --port")?;
                port = val.parse().map_err(|_| format!("Invalid --port: {val}"))?;
            }
            "--headless" => launch_app = false,
            other => return Err(format!("Unknown argument: {other}")),
        }
        i += 1;
    }

    let dist_dir = server::resolve_dist_dir(dist_override.as_deref()).ok_or_else(|| {
        "Could not locate built dist/ directory. Run `npm run build` in the repository root first or pass --dist <DIR>.".to_string()
    })?;

    server::serve_loopback(dist_dir, port, launch_app)
        .map_err(|e| format!("Server error: {e}"))
}

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    if let Some(first) = args.first() {
        match first.as_str() {
            "--help" | "-h" => {
                print_help();
                return;
            }
            "--version" | "-V" => {
                println!("ebookcraft-desktop 0.1.0");
                return;
            }
            "convert" => {
                if let Err(err) = run_convert(&args[1..]) {
                    eprintln!("Error: {err}");
                    process::exit(1);
                }
                return;
            }
            "serve" => {
                if let Err(err) = run_serve(&args[1..]) {
                    eprintln!("Error: {err}");
                    process::exit(1);
                }
                return;
            }
            _ => {}
        }
    }

    if let Err(err) = run_serve(&args) {
        eprintln!("Error: {err}");
        process::exit(1);
    }
}
