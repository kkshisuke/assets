import axios from 'axios';
import * as fs from 'fs';
import * as https from 'https';
import * as path from 'path';

interface LoomDownloadOptions {
    url: string;
    outputDir?: string;
    filename?: string;
}

class LoomDownloader {
    /**
     * Extract video ID from Loom URL
     * Supports formats:
     * - https://www.loom.com/share/{id}
     * - https://loom.com/share/{id}
     */
    private extractVideoId(url: string): string | null {
        const patterns = [
            /loom\.com\/share\/([a-zA-Z0-9]+)/,
            /loom\.com\/embed\/([a-zA-Z0-9]+)/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match && match[1]) {
                return match[1];
            }
        }

        return null;
    }

    /**
     * Fetch the direct download URL from Loom API
     */
    private async fetchDownloadUrl(videoId: string): Promise<string> {
        try {
            const response = await axios.post(
                `https://www.loom.com/api/campaigns/sessions/${videoId}/transcoded-url`,
                {},
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                }
            );

            if (response.data && response.data.url) {
                return response.data.url;
            }

            throw new Error('No download URL found in response');
        } catch (error) {
            throw new Error(`Failed to fetch download URL: ${(error as any).message}`);
        }
    }

    /**
     * Download file with progress tracking
     */
    private async downloadFile(url: string, outputPath: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const file = fs.createWriteStream(outputPath);
            let downloadedSize = 0;
            let totalSize = 0;

            https.get(url, (response) => {
                if (response.statusCode !== 200) {
                    reject(new Error(`Failed to download: HTTP ${response.statusCode}`));
                    return;
                }

                totalSize = parseInt(response.headers['content-length'] || '0', 10);
                console.log(`Total size: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`);

                response.on('data', (chunk) => {
                    downloadedSize += chunk.length;
                    const percentage = ((downloadedSize / totalSize) * 100).toFixed(2);
                    process.stdout.write(`\rDownloading: ${percentage}%`);
                });

                response.pipe(file);

                file.on('finish', () => {
                    file.close();
                    console.log('\nDownload completed!');
                    resolve();
                });

                file.on('error', (err) => {
                    fs.unlinkSync(outputPath);
                    reject(err);
                });
            }).on('error', (err) => {
                fs.unlinkSync(outputPath);
                reject(err);
            });
        });
    }

    /**
     * Main download method
     */
    async download(options: LoomDownloadOptions): Promise<string> {
        const { url, outputDir = '.', filename } = options;

        // Extract video ID
        const videoId = this.extractVideoId(url);
        if (!videoId) {
            throw new Error('Invalid Loom URL. Expected format: https://www.loom.com/share/{id}');
        }

        console.log(`Video ID: ${videoId}`);

        // Fetch download URL
        console.log('Fetching download URL...');
        const downloadUrl = await this.fetchDownloadUrl(videoId);
        console.log('Download URL retrieved successfully!');

        // Prepare output path
        const outputFilename = filename || `loom-${videoId}.mp4`;
        const outputPath = path.join(outputDir, outputFilename);

        // Ensure output directory exists
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Download the video
        console.log(`Downloading to: ${outputPath}`);
        await this.downloadFile(downloadUrl, outputPath);

        return outputPath;
    }
}

/**
 * CLI Interface
 */
async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        console.log(`
Loom Video Downloader
=====================

Usage:
  ts-node script/loom-downloader.ts <loom-url> [options]

Arguments:
  loom-url              The Loom video URL (e.g., https://www.loom.com/share/abc123)

Options:
  -o, --output <dir>    Output directory (default: current directory)
  -f, --filename <name> Output filename (default: loom-{id}.mp4)
  -h, --help           Show this help message

Examples:
  ts-node script/loom-downloader.ts https://www.loom.com/share/abc123
  ts-node script/loom-downloader.ts https://www.loom.com/share/abc123 -o ./videos
  ts-node script/loom-downloader.ts https://www.loom.com/share/abc123 -o ./videos -f my-video.mp4
        `);
        process.exit(0);
    }

    const loomUrl = args[0];
    const options: LoomDownloadOptions = { url: loomUrl };

    // Parse options
    for (let i = 1; i < args.length; i++) {
        if ((args[i] === '-o' || args[i] === '--output') && args[i + 1]) {
            options.outputDir = args[i + 1];
            i++;
        } else if ((args[i] === '-f' || args[i] === '--filename') && args[i + 1]) {
            options.filename = args[i + 1];
            i++;
        }
    }

    try {
        const downloader = new LoomDownloader();
        const outputPath = await downloader.download(options);
        console.log(`\nSuccess! Video saved to: ${outputPath}`);
    } catch (error) {
        console.error(`\nError: ${(error as any).message}`);
        process.exit(1);
    }
}

// Run if executed directly
if (require.main === module) {
    main();
}

export { LoomDownloader, LoomDownloadOptions };
