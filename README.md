# 🎵 Spotify Clone – Supabase Integration

A Spotify-inspired music streaming web application built using **HTML, CSS, JavaScript, Node.js, and Supabase**. The project provides a music player interface where users can explore songs, search the music library, create custom playlists, and play music stored in Supabase.

## 🚀 Features

- **Music Player:** Play and pause songs.
- **Next & Previous:** Switch between tracks.
- **Shuffle:** Play songs in random order.
- **Trending Songs:** Explore trending music.
- **Search Songs:** Search songs by title, artist, album, or mood.
- **Mood-Based Playlists:** Discover songs based on different moods, such as Happy, Sad, Romantic, Chill, and Energetic.
- **Custom Playlists:** Create, manage, and delete personal playlists.
- **Progress Bar:** Track playback progress and seek through songs.
- **Supabase Integration:** Fetch song information from a Supabase database.
- **Supabase Storage:** Store and stream audio files and cover images.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure of the application |
| CSS3 | Styling and responsive layout |
| JavaScript | Music player functionality and interactivity |
| Node.js | Runs the song upload script |
| Supabase | Backend database and cloud storage |
| npm | Manages Node.js dependencies |
| LocalStorage | Saves custom playlists in the browser |

## 📂 Project Structure

```text
Spotify_Clone_Supabase/
│
├── images/                 # Images, icons and cover artwork
│
├── songs/                  # Local MP3 files for uploading
│
├── index.html              # Main application page
├── style.css               # Application styling
├── script.js               # Music player functionality
├── songs.json              # Song metadata
│
├── supabase-config.js      # Supabase client configuration
├── supabase-setup.sql      # Database and storage setup
│
├── upload-songs.js         # Uploads songs to Supabase
├── package.json            # Node.js dependencies and scripts
├── package-lock.json       # Dependency lock file
│
├── .env.example            # Environment variable template
├── .gitignore              # Excludes private and unnecessary files
└── SETUP_GUIDE.md          # Detailed setup instructions
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Move into the project directory:

```bash
cd Spotify_Clone_Supabase
```

### 2. Install Dependencies

Make sure Node.js and npm are installed.

Run:

```bash
npm install
```

### 3. Configure Supabase

1. Create an account at [Supabase](https://supabase.com/).
2. Create a new Supabase project.
3. Open **SQL Editor** in your Supabase dashboard.
4. Copy the contents of `supabase-setup.sql`.
5. Execute the SQL script.

This creates:
- A `songs` table to store song information.
- A public `music` Storage bucket for audio files and cover images.
- Read-access policies for the application.

### 4. Configure Supabase Credentials

Open `supabase-config.js` and add your own:

- Supabase Project URL
- Supabase Anon / Publishable Key

Never put your service-role secret key in frontend JavaScript.

### 5. Upload Songs to Supabase

To upload local MP3 files, prepare a `songs` folder containing the audio files whose names match the entries in `songs.json`.

Create a `.env` file using `.env.example` and add:

```env
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Keep this file private and never upload it to GitHub.

Run:

```bash
npm run upload-songs
```

The upload script transfers the audio files and available cover images to Supabase Storage and inserts or updates their metadata in the database.

### 6. Run the Project

Start a local development server:

```bash
py -m http.server 5500
```

Open your browser and visit:

```text
http://localhost:5500
```

Your Spotify Clone is ready to use!

## 🗄️ Database Structure

The project uses a Supabase table named `songs`.

| Column | Description |
|---|---|
| id | Unique song ID |
| title | Song title |
| artist | Artist name |
| album | Album name |
| mood | Song mood |
| audio_url | Audio file URL |
| cover_url | Cover image URL |
| created_at | Record creation timestamp |

## 🔐 Security

- `.env` contains private credentials and must not be committed.
- The service-role key must only be used in trusted local scripts.
- The frontend uses the Supabase anon/publishable key.
- Supabase Storage is configured for public reading.

## 🎯 Project Objective

The main objective of this project is to understand frontend development, JavaScript-based music player functionality, backend integration, database management, cloud storage, and Node.js scripting.

## 👩‍💻 Author

**Khushi Gupta**

GitHub: [https://github.com/khushigupta85]
