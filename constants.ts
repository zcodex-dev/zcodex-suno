export type GenreType = 
  | 'Hip Hop' 
  | 'Rock' 
  | 'Pop' 
  | 'Electronic' 
  | 'Jazz' 
  | 'Classical' 
  | 'Metal' 
  | 'Lo-Fi'
  | 'Reggaeton'
  | 'Afrobeat'
  | 'EDM' 
  | 'Dubstep'
  | 'Sleep'
  | 'Peaceful'
  | 'Chill'
  | 'R&B'
  | 'Soul'
  | 'Funk'
  | 'Disco'
  | 'Trap'
  | 'Indie'
  | 'Folk'
  | 'Blues'
  | 'Country'
  | 'Reggae'
  | 'House'
  | 'Techno'
  | 'Trance'
  | 'Synthwave'
  | 'K-Pop'
  | 'J-Pop'
  | 'Anime'
  | 'Soundtrack'
  | 'Relaxing'
  | 'Beach'
  | 'Dembow';

export interface GenreData {
  moods: string[];
  instruments: string[];
  vocals: string[];
}

export const GENRE_DATA: Record<GenreType, GenreData> = {
  "Hip Hop": {
    moods: ["Gritty", "Urban", "Chill", "Aggressive", "Confident", "Old School"],
    instruments: ["808 Bass", "Boom Bap Drums", "Vinyl Crackle", "Synth Brass", "Sampling", "Hi-Hats"],
    vocals: ["Flowing Rap", "Male Vocals", "Autotune Hook", "Rhythmic Speech", "Female Backing"]
  },
  "Rock": {
    moods: ["Energetic", "Rebellious", "Melodic", "Heavy", "Raw", "Anthemic"],
    instruments: ["Electric Guitar", "Distortion", "Live Drums", "Bass Guitar", "Power Chords", "Acoustic Bridge"],
    vocals: ["Gritty Vocals", "Powerful Belting", "Screams", "Raspy Male Vocals", "Harmonized Chorus"]
  },
  "Pop": {
    moods: ["Upbeat", "Catchy", "Emotional", "Danceable", "Radiant", "Summer Vibes"],
    instruments: ["Synthesizer", "Drum Machine", "Piano", "Funk Guitar", "Claps", "Deep Bass"],
    vocals: ["Clean Vocals", "Auto-Tune", "Harmony", "Female Lead", "Male Falsetto", "Bright Pop Vocals"]
  },
  "Electronic": {
    moods: ["Futuristic", "Hypnotic", "Euphoric", "Dark", "High Energy", "Cyberpunk"],
    instruments: ["Sawtooth Synth", "Arpeggiator", "Drum Machine", "Sub Bass", "Glitch Effects", "Pad Swells"],
    vocals: ["Sampled Vocals", "Ethereal", "Robotic", "Chopped Vocals", "Female Whisper"]
  },
  "Jazz": {
    moods: ["Smooth", "Sophisticated", "Improvisational", "Relaxed", "Noir", "Playful"],
    instruments: ["Saxophone", "Double Bass", "Piano", "Brushes", "Trumpet", "Trombone"],
    vocals: ["Scat Singing", "Crooning", "Soulful Female Vocals", "Velvet Tone", "Spoken Word"]
  },
  "Classical": {
    moods: ["Epic", "Somber", "Majestic", "Delicate", "Dramatic", "Cinematic"],
    instruments: ["Violin", "Cello", "Grand Piano", "Orchestral Swell", "French Horn", "Timpani"],
    vocals: ["Operatic", "Choir", "Soprano", "Tenor", "Choral Arrangement"]
  },
  "Metal": {
    moods: ["Aggressive", "Dark", "Intense", "Chaos", "Doom", "Speed"],
    instruments: ["Distorted Guitar", "Double Kick Drum", "Down-tuned Bass", "Symphonic Elements", "Blast Beats"],
    vocals: ["Growls", "Screams", "Operatic", "Guttural", "Aggressive Shouts"]
  },
  "Lo-Fi": {
    moods: ["Nostalgic", "Relaxed", "Sleepy", "Mellow", "Study Vibes", "Melancholy"],
    instruments: ["Rhodes Piano", "Vinyl Crackle", "Slow Beats", "Flute", "Soft Guitar", "Rain Sounds"],
    vocals: ["Soft Mumble", "Sampled Dialogue", "Whispers", "Humming", "Low Fidelity Vocals"]
  },
  "Reggaeton": {
    moods: ["Sensual", "Party", "Rhythmic", "Tropical", "Dance", "Energetic"],
    instruments: ["Dembow Rhythm", "Synthesizer", "Deep Bass", "Steel Drums", "Acoustic Guitar"],
    vocals: ["Spanish Rap", "Melodic Singing", "Auto-Tune", "Chants", "Ad-libs"]
  },
  "Afrobeat": {
    moods: ["Groovy", "Joyful", "Spiritual", "Rhythmic", "Sunny", "Uplifting"],
    instruments: ["Complex Percussion", "Brass Section", "Shakers", "Bass Guitar", "Electric Organ"],
    vocals: ["Pidgin English", "Call and Response", "Chants", "Relaxed Flow", "Harmonies"]
  },
  "EDM": {
    moods: ["Festival", "Euphoric", "High Energy", "Intense", "Party", "Banger"],
    instruments: ["Super Saw Synth", "Build-ups", "Heavy Kick", "Sidechain Compression", "White Noise"],
    vocals: ["Soaring Female Vocals", "Chopped Samples", "Pop Vocals", "Shouts"]
  },
  "Dubstep": {
    moods: ["Grimey", "Heavy", "Dark", "Aggressive", "Glitchy", "Chaotic"],
    instruments: ["Wobble Bass", "Growls", "Sub Bass", "Hard Snares", "LFO Modulation"],
    vocals: ["Pre-drop Samples", "Aggressive Raps", "Reggae Samples", "Distorted Shouts"]
  },
  "Sleep": {
    moods: ["Calm", "Dreamy", "Slow", "Peaceful", "Meditation", "Deep Sleep"],
    instruments: ["Soft Pads", "White Noise", "Slow Piano", "Ambient Drone", "Binaural Beats"],
    vocals: ["None", "Soft Whispers", "Breathing Sounds"]
  },
  "Peaceful": {
    moods: ["Serene", "Tranquil", "Gentle", "Hopeful", "Nature", "Healing"],
    instruments: ["Harp", "Flute", "Acoustic Guitar", "Piano", "Nature Sounds"],
    vocals: ["Ethereal Humming", "Soft Choir", "Angelic Vocals"]
  },
  "Chill": {
    moods: ["Laid back", "Cool", "Lounge", "Vibey", "Easygoing", "Warm"],
    instruments: ["Downtempo Beats", "Electric Piano", "Smooth Synth", "Muted Trumpet", "Jazzy Chords"],
    vocals: ["Smooth R&B", "Soft Soul", "Relaxed Verse"]
  },
  "R&B": {
    moods: ["Soulful", "Smooth", "Emotional", "Romantic", "Groovy", "Sexy"],
    instruments: ["Bass Guitar", "Finger Snaps", "Synthesizer", "Piano", "Drum Machine", "Slow Jam Beats"],
    vocals: ["Melodic", "Runs & Riffs", "Harmonized", "Falsetto", "Spoken Intro"]
  },
  "Soul": {
    moods: ["Deep", "Expressive", "Passionate", "Classic", "Warm", "Heartfelt"],
    instruments: ["Hammond Organ", "Bass", "Horn Section", "Electric Guitar", "Piano"],
    vocals: ["Powerful", "Gospel-influenced", "Raw Emotion", "Call and Response"]
  },
  "Funk": {
    moods: ["Groovy", "Danceable", "Upbeat", "Funky", "Tight", "Energetic"],
    instruments: ["Slap Bass", "Wah Pedal Guitar", "Brass Section", "Clavinet", "Syncopated Drums"],
    vocals: ["Rhythmic", "Shouts", "Falsetto", "Group Chants"]
  },
  "Disco": {
    moods: ["Dance", "Glittering", "Happy", "Retro", "Nightlife", "Steady"],
    instruments: ["Four-on-the-floor Kick", "String Section", "Funky Bassline", "Electric Piano", "Hi-Hats"],
    vocals: ["Diva Vocals", "Falsetto", "Reverb", "Catchy Hooks"]
  },
  "Trap": {
    moods: ["Dark", "Hype", "Urban", "Flexing", "Aggressive", "Moody"],
    instruments: ["808 Bass (Heavy)", "Rolling Hi-Hats", "Snare Rolls", "Dark Pads", "Brass Hits"],
    vocals: ["Autotune", "Mumble Rap", "Triplets", "Ad-libs"]
  },
  "Indie": {
    moods: ["Quirky", "Alternative", "Lo-fi", "Melancholic", "Upbeat", "Raw"],
    instruments: ["Jangly Guitar", "Vintage Synths", "Bass Guitar", "Drum Kit (Dry)", "Acoustic"],
    vocals: ["Unique Tone", "Imperfect", "Reverb-heavy", "Layered"]
  },
  "Folk": {
    moods: ["Storytelling", "Acoustic", "Raw", "Traditional", "Earthy", "Warm"],
    instruments: ["Acoustic Guitar", "Banjo", "Fiddle", "Harmonica", "Upright Bass"],
    vocals: ["Raw", "Emotional", "Storyteller", "Group Harmonies"]
  },
  "Blues": {
    moods: ["Melancholy", "Soulful", "Raw", "Gritty", "Expressive", "Roots"],
    instruments: ["Slide Guitar", "Harmonica", "Piano", "Bass", "Drums"],
    vocals: ["Raspy", "Emotive", "Call and Response", "Powerful"]
  },
  "Country": {
    moods: ["Heartbreak", "Storytelling", "Patriotic", "Party", "Nostalgic", "Southern"],
    instruments: ["Acoustic Guitar", "Pedal Steel", "Fiddle", "Telecaster", "Banjo"],
    vocals: ["Twang", "Southern Accent", "Belting", "Ballad"]
  },
  "Reggae": {
    moods: ["Chill", "Spiritual", "Protest", "Groovy", "Island", "Laid-back"],
    instruments: ["Off-beat Guitar", "Bass (Heavy)", "Organ Shuffle", "Horns", "Bongos"],
    vocals: ["Patois", "Melodic", "Conscious Lyrics", "Call and Response"]
  },
  "House": {
    moods: ["Groovy", "Dance", "Club", "Hypnotic", "Uplifting", "4-on-the-floor"],
    instruments: ["909 Drums", "Piano Chords", "Bass Loop", "Vocal Chops", "Hi-Hats"],
    vocals: ["Soulful Diva", "Repetitive Loops", "Spoken Phrases"]
  },
  "Techno": {
    moods: ["Industrial", "Dark", "Repetitive", "Driving", "Futuristic", "Minimal"],
    instruments: ["909 Kick", "Rumble Bass", "Metallic Percussion", "Modular Synth", "Noise"],
    vocals: ["Minimal", "Spoken", "Glitched", "None"]
  },
  "Trance": {
    moods: ["Euphoric", "Hypnotic", "Driving", "Uplifting", "Atmospheric", "Build-up"],
    instruments: ["Supersaw Leads", "Arpeggiators", "Rolling Bass", "Pads", "Gate Effects"],
    vocals: ["Ethereal", "Echoing", "Female Ad-libs", "Whispers"]
  },
  "Synthwave": {
    moods: ["Retro", "Neon", "Nostalgic", "Driving", "80s", "Futuristic"],
    instruments: ["Analog Synths", "Gated Reverb Drums", "Arpeggiators", "Saws", "Keytar"],
    vocals: ["Reverb-heavy", "Vocoder", "Melodic", "Dramatic"]
  },
  "K-Pop": {
    moods: ["Catchy", "Polished", "Energetic", "Cute", "Cool", "High Production"],
    instruments: ["Synthesizers", "Pop Drums", "Bass", "EDM Drops", "Rap Breaks"],
    vocals: ["Group Harmonies", "High Notes", "Rap Verses", "English Hooks"]
  },
  "J-Pop": {
    moods: ["Anime", "Fast", "Upbeat", "Cute", "Melodic", "Complex Chords"],
    instruments: ["Electric Guitar", "Piano", "Fast Drums", "Strings", "Synth Lead"],
    vocals: ["High Pitch", "Emotional", "Fast Delivery", "Clear"]
  },
  "Anime": {
    moods: ["Opening Theme", "Battle", "Emotional", "High Energy", "Dramatic", "Fantasy"],
    instruments: ["Fast Rock Drums", "Orchestral Hits", "Electric Guitar Solo", "Piano", "Synth"],
    vocals: ["Powerful", "Japanese", "Emotional Belting", "Character Voice"]
  },
  "Soundtrack": {
    moods: ["Cinematic", "Epic", "Emotional", "Tense", "Atmospheric", "Grand"],
    instruments: ["Full Orchestra", "Hybrid Synths", "Taiko Drums", "Piano", "Brass"],
    vocals: ["Choir", "Ethereal Solo", "None"]
  },
  "Relaxing": {
    moods: ["Calm", "Gentle", "Soothing", "Meditative", "Soft", "Airy"],
    instruments: ["Soft Piano", "Acoustic Guitar", "Flute", "Light Strings", "Nature Sounds"],
    vocals: ["Soft Humming", "Whisper", "Gentle Crooning", "None"]
  },
  "Beach": {
    moods: ["Sunny", "Carefree", "Summer", "Tropical", "Warm", "Happy"],
    instruments: ["Ukulele", "Steel Drums", "Acoustic Guitar", "Shakers", "Light Percussion"],
    vocals: ["Bright", "Optimistic", "Group Chorus", "Hey Chants"]
  },
  "Dembow": {
    moods: ["Fast", "Energetic", "Party", "Urban", "Raw", "Bouncy"],
    instruments: ["Dembow Rhythm (Fast)", "Heavy Kick", "Simple Synth", "Repetitive Loops", "Samples"],
    vocals: ["Fast Rap", "Repetitive Hooks", "Chants", "Aggressive Flow"]
  }
};

export const VIDEO_ENVIRONMENTS = [
  "Deep Snow",
  "Golden Sand",
  "Lava Fields",
  "Rainy Cyberpunk City",
  "Lush Rainforest",
  "Underwater Ruins",
  "Floating Islands",
  "Neon Space Station",
  "Ancient Desert Temple",
  "Stormy Ocean",
  "Autumn Forest",
  "Crystalline Caves",
  "Abandoned Factory",
  "Cyber-Bunker",
  "Futuristic Beach"
];

export const VIDEO_ANIMATIONS = [
  "Slow Motion",
  "Fast Motion",
  "Cinematic Pan",
  "Tracking Shot",
  "Drone Sweep",
  "Handheld Shake",
  "Time-lapse",
  "Hyper-lapse",
  "Glitch Effect",
  "Stop Motion",
  "360 Degree Orbit",
  "Low Angle Tilt",
  "First Person View",
  "Dynamic Zoom-in"
];

export const getGenreList = (): GenreType[] => {
  return Object.keys(GENRE_DATA).sort() as GenreType[];
};