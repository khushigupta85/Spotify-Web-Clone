import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env and fill both values.");
  process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const songs = JSON.parse(fs.readFileSync(path.join(here, "songs.json"), "utf8"));
const mime = file => path.extname(file).toLowerCase() === ".mp3" ? "audio/mpeg" : "image/jpeg";

for (const song of songs) {
  const audioPath = path.join(here, "songs", song.file.split("/").pop());
  const coverPath = path.join(here, "images", song.cover || "music.png");
  if (!fs.existsSync(audioPath)) { console.error(`Missing audio file: ${audioPath}`); process.exitCode = 1; continue; }
  const audioObject = `audio/${path.basename(audioPath)}`;
  const audioBuffer = fs.readFileSync(audioPath);
  const { error: audioError } = await supabase.storage.from("music").upload(audioObject, audioBuffer, { contentType: mime(audioPath), upsert: true });
  if (audioError) { console.error(`Audio upload failed (${song.title}): ${audioError.message}`); process.exitCode = 1; continue; }
  const { data: audioPublic } = supabase.storage.from("music").getPublicUrl(audioObject);

  let coverUrl = null;
  if (fs.existsSync(coverPath)) {
    const coverObject = `covers/${path.basename(coverPath)}`;
    const { error: coverError } = await supabase.storage.from("music").upload(coverObject, fs.readFileSync(coverPath), { contentType: mime(coverPath), upsert: true });
    if (coverError) { console.error(`Cover upload warning (${song.title}): ${coverError.message}`); }
    else coverUrl = supabase.storage.from("music").getPublicUrl(coverObject).data.publicUrl;
  }
  const record = { id: song.id, title: song.title, artist: song.artist, album: song.album, mood: song.mood, audio_url: audioPublic.publicUrl, cover_url: coverUrl };
  const { error: dbError } = await supabase.from("songs").upsert(record, { onConflict: "id" });
  if (dbError) { console.error(`Database insert failed (${song.title}): ${dbError.message}`); process.exitCode = 1; }
  else console.log(`Uploaded: ${song.title}`);
}
if (!process.exitCode) console.log("All song records and available cover images have been uploaded.");
