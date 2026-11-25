export interface CompressionProgress {
  ratio: number;
  message: string;
}

export interface FFmpegInstance {
  load: (config: { coreURL: string; wasmURL: string }) => Promise<void>;
  writeFile: (name: string, data: Uint8Array) => Promise<void>;
  readFile: (name: string) => Promise<Uint8Array>;
  deleteFile: (name: string) => Promise<void>;
  exec: (args: string[]) => Promise<number | void>;
  off?: (event: string, callback: (args: { message?: string; progress?: number }) => void) => void;
  on: (event: string, callback: (args: { message?: string; progress?: number }) => void) => void;
  loaded: boolean;
}

let loadedFFmpegInstance: FFmpegInstance | null = null;

/**
 * Loads FFmpeg dynamically from public UMD or CDN without breaking Next.js Turbopack build
 */
export async function getFFmpeg(onLog?: (msg: string) => void): Promise<FFmpegInstance> {
  if (loadedFFmpegInstance && loadedFFmpegInstance.loaded) {
    return loadedFFmpegInstance;
  }

  if (typeof window === 'undefined') {
    throw new Error('FFmpeg can only run in the browser.');
  }

  // Load UMD script if not already on window
  const w = window as unknown as { FFmpegWASM?: { FFmpeg: new () => FFmpegInstance } };
  if (!w.FFmpegWASM) {
    await new Promise<void>((resolve, reject) => {
      const existing = document.querySelector('script[src*="ffmpeg.js"]');
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', (e) => reject(e));
        return;
      }
      const script = document.createElement('script');
      script.src = '/ffmpeg/ffmpeg.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        // Fallback to CDN if local fails
        const cdnScript = document.createElement('script');
        cdnScript.src = 'https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js';
        cdnScript.onload = () => resolve();
        cdnScript.onerror = (e) => reject(e);
        document.head.appendChild(cdnScript);
      };
      document.head.appendChild(script);
    });
  }

  if (!w.FFmpegWASM) {
    throw new Error('FFmpeg library failed to load.');
  }

  const ffmpeg = new w.FFmpegWASM.FFmpeg();
  if (onLog) {
    ffmpeg.on('log', ({ message }) => {
      if (message) onLog(message);
    });
  }

  const origin = window.location.origin;
  try {
    await ffmpeg.load({
      coreURL: `${origin}/ffmpeg/ffmpeg-core.js`,
      wasmURL: `${origin}/ffmpeg/ffmpeg-core.wasm`,
    });
  } catch {
    // Fallback to unpkg core if needed
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    await ffmpeg.load({
      coreURL: `${baseURL}/ffmpeg-core.js`,
      wasmURL: `${baseURL}/ffmpeg-core.wasm`,
    });
  }

  loadedFFmpegInstance = ffmpeg;
  return ffmpeg;
}

/**
 * Compress any audio or video file to 64kbps mono 22050Hz MP3
 */
export async function compressAudioToMp3(
  file: File,
  onProgress?: (progress: CompressionProgress) => void
): Promise<File> {
  const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
  const outputFileName = `${originalName}_compressed_64k.mp3`;

  try {
    onProgress?.({ ratio: 0.1, message: 'جاري تهيئة محرك الضغط WebAssembly...' });
    const ffmpeg = await getFFmpeg((msg) => {
      console.log('[FFmpeg Log]', msg);
    });

    ffmpeg.on('progress', ({ progress }) => {
      if (typeof progress === 'number') {
        const p = Math.min(0.95, Math.max(0.15, progress));
        onProgress?.({
          ratio: p,
          message: `جاري ضغط ومعالجة الصوت بنظام Mono 64kbps (${Math.round(p * 100)}%)...`,
        });
      }
    });

    onProgress?.({ ratio: 0.25, message: 'جاري قراءة الملف وتمريره للذاكرة...' });
    const inputExt = file.name.split('.').pop()?.toLowerCase() || 'tmp';
    const inputName = `input_${Date.now()}.${inputExt}`;
    const outputName = `output_${Date.now()}.mp3`;

    const fileBuffer = await file.arrayBuffer();
    await ffmpeg.writeFile(inputName, new Uint8Array(fileBuffer));

    onProgress?.({ ratio: 0.45, message: 'جاري استخراج وضغط الصوت بنظام Mono 64kbps...' });

    // FFmpeg arguments:
    // -vn: strip video
    // -ac 1: mono channel
    // -ar 22050: 22.05 kHz sample rate (optimal for lecture speech clarity)
    // -b:a 64k: 64 kbps bitrate
    await ffmpeg.exec([
      '-i', inputName,
      '-vn',
      '-ac', '1',
      '-ar', '22050',
      '-b:a', '64k',
      '-f', 'mp3',
      outputName
    ]);

    onProgress?.({ ratio: 0.95, message: 'جاري بناء ملف MP3 النهائي...' });
    const data = await ffmpeg.readFile(outputName);

    try {
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
    } catch {
      // ignore memory cleanup
    }

    const safeArray = new Uint8Array(data);
    const compressedBlob = new Blob([safeArray.buffer as ArrayBuffer], { type: 'audio/mp3' });
    const compressedFile = new File([compressedBlob], outputFileName, {
      type: 'audio/mp3',
      lastModified: Date.now(),
    });

    onProgress?.({ ratio: 1.0, message: 'تم ضغط الملف بنجاح!' });
    return compressedFile;

  } catch (wasmError) {
    console.warn('FFmpeg WASM error, using browser Web Audio fallback:', wasmError);
    onProgress?.({ ratio: 0.35, message: 'التحويل التلقائي عبر محرك Web Audio المدمج...' });
    return await fallbackWebAudioCompress(file, onProgress);
  }
}

/**
 * Fallback audio compressor using native Web Audio API in browser
 */
async function fallbackWebAudioCompress(
  file: File,
  onProgress?: (progress: CompressionProgress) => void
): Promise<File> {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioContext = new AudioCtx();

  onProgress?.({ ratio: 0.45, message: 'جاري فك تشفير الصوت في المتصفح...' });
  const arrayBuffer = await file.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

  onProgress?.({ ratio: 0.65, message: 'جاري تقليص القنوات إلى Mono وضبط التردد...' });
  const targetSampleRate = 22050;
  const numChannels = 1;
  const length = Math.ceil(audioBuffer.duration * targetSampleRate);

  const offlineContext = new OfflineAudioContext(numChannels, length, targetSampleRate);
  const source = offlineContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(offlineContext.destination);
  source.start(0);

  const renderedBuffer = await offlineContext.startRendering();
  onProgress?.({ ratio: 0.85, message: 'جاري إنشاء ملف الصوت الصغير...' });

  const wavBlob = audioBufferToWavBlob(renderedBuffer);
  const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

  onProgress?.({ ratio: 1.0, message: 'تم الضغط بنجاح!' });
  return new File([wavBlob], `${originalName}_optimized.wav`, {
    type: 'audio/wav',
    lastModified: Date.now(),
  });
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const out = new DataView(new ArrayBuffer(length));
  const channels: Float32Array[] = [];
  let offset = 0;
  let pos = 0;

  function setUint16(data: number) {
    out.setUint16(pos, data, true);
    pos += 2;
  }

  function setUint32(data: number) {
    out.setUint32(pos, data, true);
    pos += 4;
  }

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1);
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }

  while (offset < buffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
      out.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([out.buffer], { type: 'audio/wav' });
}
