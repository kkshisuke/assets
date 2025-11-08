# Loom Video Downloader

A TypeScript utility to download Loom videos directly from their share URLs.

## Features

- Download Loom videos using their share URL
- Progress tracking with download percentage
- Custom output directory and filename support
- Automatic video ID extraction from URLs
- File size display

## Installation

The downloader uses existing project dependencies (axios, typescript, ts-node).

## Usage

### Command Line

#### Basic Usage

```bash
npm run loom-download -- <loom-url>
```

Or directly with ts-node:

```bash
ts-node script/loom-downloader.ts <loom-url>
```

#### With Options

Download to a specific directory:

```bash
npm run loom-download -- https://www.loom.com/share/abc123 -o ./downloads
```

Download with a custom filename:

```bash
npm run loom-download -- https://www.loom.com/share/abc123 -f my-video.mp4
```

Download to a specific directory with custom filename:

```bash
npm run loom-download -- https://www.loom.com/share/abc123 -o ./videos -f tutorial.mp4
```

### Programmatic Usage

You can also use the downloader in your TypeScript code:

```typescript
import { LoomDownloader } from './script/loom-downloader';

const downloader = new LoomDownloader();

await downloader.download({
    url: 'https://www.loom.com/share/abc123',
    outputDir: './videos',
    filename: 'my-video.mp4'
});
```

## Options

- `-o, --output <dir>` - Output directory (default: current directory)
- `-f, --filename <name>` - Output filename (default: loom-{id}.mp4)
- `-h, --help` - Show help message

## Supported URL Formats

The downloader supports the following Loom URL formats:

- `https://www.loom.com/share/{id}`
- `https://loom.com/share/{id}`
- `https://www.loom.com/embed/{id}`
- `https://loom.com/embed/{id}`

## Examples

### Example 1: Quick Download

```bash
npm run loom-download -- https://www.loom.com/share/abc123def456
```

Output: `loom-abc123def456.mp4` in the current directory

### Example 2: Organized Downloads

```bash
mkdir -p videos/tutorials
npm run loom-download -- https://www.loom.com/share/abc123 -o videos/tutorials -f setup-guide.mp4
```

Output: `videos/tutorials/setup-guide.mp4`

### Example 3: Batch Download Script

Create a shell script to download multiple videos:

```bash
#!/bin/bash
# download-loom-videos.sh

videos=(
    "https://www.loom.com/share/video1"
    "https://www.loom.com/share/video2"
    "https://www.loom.com/share/video3"
)

for url in "${videos[@]}"; do
    npm run loom-download -- "$url" -o ./downloaded-videos
done
```

## How It Works

1. **URL Parsing**: Extracts the video ID from the Loom URL
2. **API Request**: Makes a POST request to Loom's API endpoint to get the transcoded video URL
3. **Download**: Downloads the video file with progress tracking
4. **Save**: Saves the video to the specified location

## Technical Details

The downloader uses Loom's public API endpoint:

```
POST https://www.loom.com/api/campaigns/sessions/{id}/transcoded-url
```

This endpoint returns a direct download URL for the video file.

## Limitations

- Requires the Loom video to be publicly accessible
- Download availability depends on the video owner's settings
- Some videos may require authentication (not currently supported)
- Very large videos (>20GB) may have download restrictions

## Error Handling

The downloader provides clear error messages for common issues:

- Invalid URL format
- Video not found or not accessible
- Network errors during download
- File system errors (permissions, disk space, etc.)

## Troubleshooting

### "Invalid Loom URL" Error

Make sure your URL follows one of the supported formats:
- `https://www.loom.com/share/{id}`
- `https://loom.com/share/{id}`

### "Failed to fetch download URL" Error

This may occur if:
- The video is private or restricted
- The video ID is incorrect
- The video has been deleted
- Network connectivity issues

### Download Stuck or Slow

- Check your internet connection
- Ensure you have sufficient disk space
- Large videos may take time to download

## License

MIT License - Same as the parent project
