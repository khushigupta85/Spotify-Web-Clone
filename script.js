import { supabase, isSupabaseConfigured } from "./supabase-config.js";

const player = document.getElementById("audioPlayer");
const playBtn = document.getElementById("play");
const previousBtn = document.getElementById("previous");
const nextBtn = document.getElementById("next");
const songInfo = document.querySelector(".songInfo");
const timeDisplay = document.querySelector(".time");
const progress = document.querySelector(".bar");
const shuffleButton = document.querySelector(".shuffleButton");
const left = document.querySelector(".left");
const searchInput = document.querySelector(".input");
const hamburger = document.querySelector(".hamburger");
const appMessage = document.getElementById("appMessage");

let songs = [];
let currentIndex = -1;
let currentPlaylist = [];
let isShuffle = false;
let customPlaylists = JSON.parse(localStorage.getItem("customPlaylists") || "{}");

function message(text, isError = false) {
  if (!appMessage) return;
  appMessage.textContent = text;
  appMessage.classList.toggle("error", isError);
  appMessage.classList.add("show");
  window.clearTimeout(message.timer);
  message.timer = window.setTimeout(() => appMessage.classList.remove("show"), 6500);
}
function formatTime(value) {
  if (!Number.isFinite(value)) return "00:00";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
}
function artistText(song) { return song.artist || "Unknown artist"; }
function safeText(value) { return String(value ?? ""); }
function savePlaylists() { localStorage.setItem("customPlaylists", JSON.stringify(customPlaylists)); }

function setActiveSong(index) {
  currentIndex = index;
  const song = songs[index];
  if (!song) return;
  player.src = song.audio_url;
  songInfo.textContent = song.title;
  progress.value = 0;
  timeDisplay.textContent = "00:00 / 00:00";
  player.play().then(() => { playBtn.src = "images/pause.png"; })
    .catch(() => message(`Could not play “${song.title}”. Check its Storage audio URL.`, true));
  document.querySelectorAll(".song-row").forEach(row => row.classList.toggle("playing", Number(row.dataset.index) === index));
}
function renderSongRows(container, indices) {
  container.innerHTML = "";
  indices.forEach((songIndex, position) => {
    const song = songs[songIndex];
    if (!song) return;
    const row = document.createElement("div");
    row.className = "song-row";
    row.dataset.index = String(songIndex);
    const number = document.createElement("div"); number.className = "no"; number.textContent = `${position + 1}.`;
    const title = document.createElement("div"); title.className = "song"; title.textContent = song.title;
    const artist = document.createElement("div"); artist.className = "artist"; artist.textContent = `(${artistText(song)})`;
    row.append(number, title, artist);
    row.addEventListener("click", () => setActiveSong(songIndex));
    container.appendChild(row);
  });
}
function renderLibrary() {
  left.innerHTML = `
    <div class="moodSelector"><label for="moodSelect">What's your mood? 🎵</label>
      <select id="moodSelect"><option value="">Select your mood</option>
        <option value="happy">😊 Happy</option><option value="sad">😢 Sad</option>
        <option value="energetic">⚡ Energetic</option><option value="calm">😌 Calm</option>
        <option value="chill">😎 Chill</option><option value="romantic">❤️ Romantic</option>
        <option value="excited">🤩 Excited</option><option value="peaceful">🌿 Peaceful</option>
      </select>
    </div>
    <div class="heading"><h2>Your Library</h2><button class="point" id="createPlaylist"><img class="plus" src="images/plus.png" alt=""> Create</button></div>
    <div class="songCarton" id="songList"></div>
    <div class="customPlaylists" id="customPlaylists"></div>
    <div class="link"><ul>
      <li><a href="https://www.spotify.com/in-en/legal/end-user-agreement/">Legal</a></li>
      <li><a href="https://www.spotify.com/in-en/safetyandprivacy">Safety and Privacy Centre</a></li>
      <li><a href="https://www.spotify.com/in-en/legal/privacy-policy/">Privacy Policy</a></li>
      <li><a href="https://www.spotify.com/in-en/legal/cookies-policy/">Cookies</a></li>
      <li><a href="https://www.spotify.com/in-en/accessibility">Accessibility</a></li>
    </ul><div class="foot"><span><a href="https://www.spotify.com/in-en/legal/cookies-policy/">Cookies</a></span>
      <span class="combine"><button class="capsule"><img class="globe" src="images/globe2.png" alt="">English</button></span></div></div>`;
  currentPlaylist = songs.map((_, i) => i);
  renderSongRows(document.getElementById("songList"), currentPlaylist);
  document.getElementById("moodSelect").addEventListener("change", e => { if (e.target.value) openMood(e.target.value); });
  document.getElementById("createPlaylist").addEventListener("click", createPlaylist);
  renderCustomPlaylists();
}
function openMood(mood) {
  const matches = songs.map((s, i) => ({s, i})).filter(x => (x.s.mood || "").toLowerCase() === mood);
  const indices = matches.map(x => x.i);
  currentPlaylist = indices;
  left.innerHTML = `<div class="heading"><h2>${moodEmoji(mood)} ${mood[0].toUpperCase()+mood.slice(1)} Playlist</h2><button class="point" id="backLibrary">← Library</button></div><div class="songCarton" id="moodSongs"></div>`;
  renderSongRows(document.getElementById("moodSongs"), indices);
  document.getElementById("backLibrary").addEventListener("click", renderLibrary);
  if (!indices.length) message(`No songs are tagged with the mood “${mood}” yet.`);
}
function moodEmoji(mood) { return ({happy:"😊",sad:"😢",energetic:"⚡",calm:"😌",chill:"😎",romantic:"❤️",excited:"🤩",peaceful:"🌿"})[mood] || "🎵"; }
function renderCustomPlaylists() {
  const host = document.getElementById("customPlaylists"); if (!host) return;
  host.innerHTML = "";
  Object.entries(customPlaylists).forEach(([name, indices]) => {
    const row = document.createElement("div"); row.className = "customPlaylist";
    const details = document.createElement("div"); details.className = "playlistDetails";
    details.innerHTML = `<div class="playlistIcon">🎵</div><div><div class="playlistName"></div><div class="playlistCount"></div></div>`;
    details.querySelector(".playlistName").textContent = name;
    details.querySelector(".playlistCount").textContent = `${indices.length} songs`;
    details.addEventListener("click", () => openCustomPlaylist(name));
    const del = document.createElement("button"); del.className = "deletePlaylist"; del.textContent = "🗑";
    del.addEventListener("click", e => { e.stopPropagation(); if (confirm(`Delete “${name}” playlist?`)) { delete customPlaylists[name]; savePlaylists(); renderCustomPlaylists(); } });
    row.append(details, del); host.appendChild(row);
  });
}
function createPlaylist() {
  const name = (prompt("Enter a name for your playlist:") || "").trim();
  if (!name) return;
  if (customPlaylists[name]) return alert("A playlist with this name already exists.");
  customPlaylists[name] = []; savePlaylists(); renderCustomPlaylists(); openCustomPlaylist(name);
}
function openCustomPlaylist(name) {
  const indices = customPlaylists[name] || []; currentPlaylist = [...indices];
  left.innerHTML = `<div class="heading"><h2>🎵 ${escapeHTML(name)}</h2><button class="point" id="backLibrary">← Library</button></div><div class="songCarton" id="customSongs"></div><button id="addSongsButton" class="addSongsButton">+ Add Songs</button>`;
  renderSongRows(document.getElementById("customSongs"), indices);
  document.getElementById("backLibrary").addEventListener("click", renderLibrary);
  document.getElementById("addSongsButton").addEventListener("click", () => showSongSelector(name));
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function showSongSelector(name) {
  const overlay = document.createElement("div"); overlay.className = "playlistOverlay";
  const popup = document.createElement("div"); popup.className = "playlistPopup";
  popup.innerHTML = `<h2>Add Songs</h2><p>Choose songs for “${escapeHTML(name)}”</p><div class="songSelection" id="songSelection"></div><div class="popupButtons"><button id="cancelSongs">Cancel</button><button id="saveSongs">Add Songs</button></div>`;
  overlay.appendChild(popup); document.body.appendChild(overlay);
  const selection = popup.querySelector("#songSelection");
  songs.forEach((song, index) => {
    const label = document.createElement("label"); label.className = "songCheckbox";
    const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.value = String(index); checkbox.checked = customPlaylists[name].includes(index);
    const title = document.createElement("span"); title.textContent = song.title;
    const artist = document.createElement("small"); artist.textContent = artistText(song);
    label.append(checkbox, title, artist); selection.appendChild(label);
  });
  popup.querySelector("#cancelSongs").addEventListener("click", () => overlay.remove());
  popup.querySelector("#saveSongs").addEventListener("click", () => {
    customPlaylists[name] = [...selection.querySelectorAll("input:checked")].map(el => Number(el.value));
    savePlaylists(); overlay.remove(); openCustomPlaylist(name);
  });
}

playBtn.addEventListener("click", () => {
  if (currentIndex < 0) { if (currentPlaylist.length) setActiveSong(currentPlaylist[0]); return; }
  if (player.paused) player.play().then(() => playBtn.src = "images/pause.png");
  else { player.pause(); playBtn.src = "images/play.png"; }
});
function moveSong(direction) {
  if (!currentPlaylist.length) return;
  if (currentIndex < 0) { setActiveSong(currentPlaylist[0]); return; }
  let pos = currentPlaylist.indexOf(currentIndex);
  if (isShuffle && currentPlaylist.length > 1) {
    let nextPos; do { nextPos = Math.floor(Math.random() * currentPlaylist.length); } while (nextPos === pos);
    setActiveSong(currentPlaylist[nextPos]); return;
  }
  pos = (pos + direction + currentPlaylist.length) % currentPlaylist.length;
  setActiveSong(currentPlaylist[pos]);
}
nextBtn.addEventListener("click", () => moveSong(1));
previousBtn.addEventListener("click", () => moveSong(-1));
player.addEventListener("ended", () => moveSong(1));
player.addEventListener("pause", () => { if (player.ended || currentIndex < 0) return; playBtn.src = "images/play.png"; });
player.addEventListener("play", () => playBtn.src = "images/pause.png");
player.addEventListener("loadedmetadata", () => { timeDisplay.textContent = `00:00 / ${formatTime(player.duration)}`; progress.value = 0; });
player.addEventListener("timeupdate", () => {
  if (!Number.isFinite(player.duration) || !player.duration) return;
  timeDisplay.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
  progress.value = String(player.currentTime / player.duration * 100);
});
progress.addEventListener("input", () => { if (Number.isFinite(player.duration)) player.currentTime = Number(progress.value) / 100 * player.duration; });
shuffleButton.addEventListener("click", () => { isShuffle = !isShuffle; shuffleButton.style.backgroundColor = isShuffle ? "#e6eee8" : "transparent"; });
searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!document.getElementById("songList")) renderLibrary();
  const filtered = songs.map((song, index) => ({song,index})).filter(({song}) => `${song.title} ${song.artist} ${song.album} ${song.mood}`.toLowerCase().includes(query)).map(x => x.index);
  currentPlaylist = filtered;
  renderSongRows(document.getElementById("songList"), filtered);
});
hamburger.addEventListener("click", () => left.classList.toggle("active"));

async function loadSongs() {
  if (!isSupabaseConfigured) {
    message("Supabase is not configured yet. Follow SETUP_GUIDE.md, then add your Project URL and anon key to supabase-config.js.", true);
    return;
  }
  const { data, error } = await supabase.from("songs").select("id,title,artist,album,mood,audio_url,cover_url").order("id");
  if (error) { console.error(error); message(`Could not load songs: ${error.message}`, true); return; }
  songs = data || [];
  if (!songs.length) { message("No songs found. Run the upload script after completing the Supabase setup.", true); return; }
  renderLibrary();
  currentPlaylist = songs.map((_, i) => i);
}
loadSongs();
