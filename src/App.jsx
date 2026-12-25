import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, AudioWaveform, ExternalLink, Instagram, Radio, Headphones } from "lucide-react";
import { RADIO_CONFIG as config } from "./config";

export default function App() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(0.78);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  const [track, setTrack] = useState({ title: "Tamil Evergreen Radio", artist: "80s · 90s · Always timeless" });
  const [listeners, setListeners] = useState(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => setTime(new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true
    }).format(new Date()));
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchMetadata = async () => {
      try {
        const res = await fetch(config.nowPlayingUrl, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const song = data.now_playing?.song;
        if (active && song) setTrack({
          title: song.title || "Tamil Evergreen Radio",
          artist: song.artist || "KONGU SAARAL FM"
        });
        if (active && Number.isFinite(data.listeners?.current)) setListeners(data.listeners.current);
      } catch { /* Optional metadata; audio stream is independent. */ }
    };
    fetchMetadata();
    const id = setInterval(fetchMetadata, 20000);
    return () => { active = false; clearInterval(id); };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    if (playing) { audio.pause(); setPlaying(false); return; }
    setLoading(true);
    try { await audio.play(); setPlaying(true); }
    catch { setError("Couldn't connect to the live stream. Please try again."); setPlaying(false); }
    finally { setLoading(false); }
  };

  return (
    <main className={`screen ${playing ? "is-playing" : ""}`}>
      <div className="grain" />
      <div className="glow glow-left" /><div className="glow glow-right" />
      <header className="header">
        <a className="brand" href={config.websiteUrl} aria-label="Kongu Saaral FM main website">
          <span className="brand-icon"><AudioWaveform size={23} /></span>
          <span className="brand-name">KONGU SAARAL <b>FM</b></span>
        </a>
        <div className="header-right">
          <span className="on-air"><i /> ON AIR</span>
          <a className="header-link" href={config.websiteUrl}>Website <ExternalLink size={13}/></a>
        </div>
      </header>

      <section className="stage">
        <div className="side-note left-note"><span className="vertical-line" /> THE SOUND OF NOSTALGIA</div>
        <div className="centerpiece">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="halo" />
          <div className={`record-wrap ${playing ? "spinning" : ""}`}>
            <div className="record">
              <div className="record-grooves" />
              <div className="record-label"><AudioWaveform size={34} strokeWidth={1.35}/><span>KS · FM</span></div>
              <div className="record-shine" />
            </div>
            <div className="record-shadow" />
          </div>
          <div className="orbit-dot dot-a" /><div className="orbit-dot dot-b" />
          <div className="visualizer" aria-hidden="true">
            {Array.from({length: 46}, (_, i) => <i key={i} style={{"--n":i}} />)}
          </div>
        </div>
        <div className="side-note right-note">DHARAPURAM <span>·</span> TAMIL NADU</div>
      </section>

      <section className="listen-panel">
        <div className="station-line"><span className="tiny-wave"><AudioWaveform size={15}/></span> {config.tamilName}</div>
        <div className="live-row"><span className="live-indicator"><i /> LIVE RADIO</span><span className="listeners"><Headphones size={13}/> {listeners === null ? "24 / 7" : `${listeners} listening`}</span></div>
        <h1>{track.title}</h1>
        <p className="artist">{track.artist}</p>
        <div className="soundline"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
        <div className="controls">
          <button className="volume-button" onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute" : "Mute"}>{muted || volume === 0 ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>
          <input className="volume" aria-label="Volume" type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume} onChange={e => {setVolume(Number(e.target.value));setMuted(false);}} />
          <button className={`play ${loading ? "loading" : ""}`} onClick={toggle} disabled={loading} aria-label={playing ? "Pause live radio" : "Play live radio"}>
            {loading ? <span className="spinner"/> : playing ? <Pause size={25} fill="currentColor"/> : <Play size={25} fill="currentColor"/>}
          </button>
          <span className="control-label">{playing ? "NOW PLAYING" : "TUNE IN LIVE"}</span>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <footer className="footer">
        <span className="footer-left">80s <i>·</i> 90s <i>·</i> FOREVER</span>
        <span className="footer-center">{time} <i>IST</i></span>
        <a className="instagram" href={config.instagramUrl} target="_blank" rel="noreferrer" aria-label="Kongu Saaral FM on Instagram"><Instagram size={17}/></a>
      </footer>
      <audio ref={audioRef} src={config.streamUrl} preload="none"
        onPlaying={() => {setPlaying(true);setLoading(false);}}
        onPause={() => setPlaying(false)}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onError={() => {setPlaying(false);setLoading(false);setError("The live stream is temporarily unavailable. Please try again.");}}
      />
    </main>
  );
}