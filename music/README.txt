Adding music and sky lyrics

Quickest option
Open Music, then select one or more MP3s from your device. To include lyrics,
select matching files together (Rose.mp3 and Rose.lrc, for example).
For a single track you can also select the lyrics file separately after
choosing the song. Files stay on the device for this visit.

No LRC file?
Open Lyrics & playlist, paste one line at a time and choose Apply lyrics.
Plain lines are spaced evenly over the song. To control when lines appear,
use minutes and seconds in square brackets. An empty line with a timestamp
clears the words during an instrumental break.

[00:00.00] Meet me by the roses
[00:05.50] Just before the sun goes down
[00:10.00]

Save songs.json exports your current playlist, including the applied lyrics.
The MP3s are separate. Save the JSON beside the MP3s in this music folder.
Keep filenames unchanged. A single song.mp3 is still detected automatically.

On a web server the player loads music/songs.json on opening. The shortest
playlist can be a list of filenames, for example ["Rose.mp3", "My Song.mp3"].
For timed words use seconds from the beginning of the song, as shown below.

[
  {
    "file": "Rose.mp3",
    "title": "Rose",
    "lyrics": [[0, "Meet me by the roses"], [5.5, "Just before the sun goes down"], [10, ""]]
  }
]

When opening index.html directly from disk, choose songs.json using the
Music file picker to load edits. You can select the JSON and MP3s together.
The picker accepts any .json filename, including sonh.json. The automatic
web server filename is songs.json.

The two included songs are instrumental. Their sky verses are original.
Lyrics follow the garden player only. Spotify opens in its own tab.
