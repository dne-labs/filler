'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AudioLines, Check, Clock3, LoaderCircle, Play, Upload, X } from 'lucide-react';

type ApiJob = {
  id: string;
  status: 'queued' | 'running' | 'retrying' | 'completed' | 'failed' | 'cancelled';
  error?: string;
  result?: {
    transcript: string;
    language?: string;
    durationSeconds?: number;
    realTimeFactor?: number;
    workerId?: string;
    segments?: Array<{ start: number; end: number; text: string }>;
  };
};

const terminal = new Set<ApiJob['status']>(['completed', 'failed', 'cancelled']);
const connectionError = (cause: unknown, apiUrl: string) =>
  cause instanceof TypeError
    ? `Can't connect to the backend at ${apiUrl}. Start it with “pnpm backend:dev” and wait for the model to load.`
    : cause instanceof Error
      ? cause.message
      : 'Could not connect to the backend';

export function TranscribePanel() {
  const [file, setFile] = useState<File | null>(null);
  const [audioMs, setAudioMs] = useState(0);
  const [job, setJob] = useState<ApiJob | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');

  useEffect(() => {
    if (!job || terminal.has(job.status)) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const response = await fetch(`${apiUrl}/v1/voice-requests/${job.id}`);
        const data = (await response.json()) as ApiJob & { error?: string };
        if (!response.ok) throw new Error(data.error ?? 'Could not read request status');
        if (active) {
          setJob(data);
          if (!terminal.has(data.status)) timer = setTimeout(poll, 800);
        }
      } catch (cause) {
        if (active) setError(connectionError(cause, apiUrl));
      }
    };
    timer = setTimeout(poll, 500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [apiUrl, job?.id, job?.status]);

  const chooseFile = (selected: File | null) => {
    setFile(selected);
    setAudioMs(0);
    setJob(null);
    setError('');
    if (!selected) return;
    const url = URL.createObjectURL(selected);
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0)
        setAudioMs(Math.round(audio.duration * 1000));
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => URL.revokeObjectURL(url);
    audio.src = url;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) return;
    setError('');
    setJob(null);
    setSubmitting(true);
    const form = new FormData();
    form.append('audio', file);
    form.append('clientId', `web-${crypto.randomUUID()}`);
    form.append('audioMs', String(audioMs || 1000));
    form.append('priority', 'normal');
    try {
      const response = await fetch(`${apiUrl}/v1/voice-requests`, { method: 'POST', body: form });
      const data = (await response.json()) as {
        requestId?: string;
        status?: ApiJob['status'];
        error?: string;
      };
      if (!response.ok || !data.requestId)
        throw new Error(data.error ?? 'Could not submit this audio');
      setJob({ id: data.requestId, status: data.status ?? 'queued' });
    } catch (cause) {
      setError(connectionError(cause, apiUrl));
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async () => {
    if (!job) return;
    setCancelBusy(true);
    try {
      const response = await fetch(`${apiUrl}/v1/voice-requests/${job.id}`, { method: 'DELETE' });
      const data = (await response.json()) as { cancelled?: boolean };
      if (data.cancelled)
        setJob((current) => (current ? { ...current, status: 'cancelled' } : current));
      else setError('This request has already started or finished and cannot be cancelled.');
    } catch (cause) {
      setError(connectionError(cause, apiUrl));
    } finally {
      setCancelBusy(false);
    }
  };

  return (
    <section id="transcribe" className="transcribe-section section-pad">
      <div className="transcribe-heading">
        <div>
          <p className="section-label">
            <span>04</span> / REAL SPEECH TO TEXT
          </p>
          <h2>
            Give it audio.
            <br />
            <em>Get back words.</em>
          </h2>
        </div>
        <p className="section-body">
          Upload a clip and the backend runs faster-whisper locally on the CPU. Your transcript,
          detected language, timestamps, and real-time factor come from the model.
        </p>
      </div>
      <div className="transcribe-card">
        <form className="transcribe-form" onSubmit={submit}>
          <input
            ref={fileInput}
            type="file"
            accept="audio/*,video/webm,video/mp4"
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
            hidden
          />
          <button
            type="button"
            className="transcribe-drop"
            onClick={() => fileInput.current?.click()}
          >
            <span className="transcribe-upload-icon">
              <Upload size={18} />
            </span>
            <b>{file?.name ?? 'Choose an audio file'}</b>
            <small>
              {file
                ? `${(file.size / 1024 / 1024).toFixed(2)} MB${audioMs ? ` · ${(audioMs / 1000).toFixed(1)} seconds` : ''}`
                : 'WAV, MP3, M4A, MP4, WebM, OGG, FLAC, AAC or OPUS · up to 25 MB'}
            </small>
          </button>
          <button
            className="button-primary transcribe-button"
            type="submit"
            disabled={!file || submitting || (!!job && !terminal.has(job.status))}
          >
            {submitting ? (
              <>
                <LoaderCircle className="transcribe-spin" size={15} /> Sending audio
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" /> Transcribe audio
              </>
            )}
          </button>
        </form>
        {error && (
          <p className="transcribe-error" role="alert">
            {error}
          </p>
        )}
        {job && (
          <div className="transcribe-result" aria-live="polite">
            <div className="transcribe-result-head">
              <span className="transcribe-status-icon">
                {job.status === 'completed' ? (
                  <Check size={15} />
                ) : ['queued', 'retrying'].includes(job.status) ? (
                  <Clock3 size={15} />
                ) : (
                  <AudioLines size={15} />
                )}
              </span>
              <b>
                {job.status === 'completed' ? 'Transcription complete' : `Request ${job.status}`}
              </b>
              <code>{job.id.slice(0, 8)}</code>
              {!terminal.has(job.status) && (
                <button
                  type="button"
                  className="transcribe-cancel"
                  onClick={cancel}
                  disabled={cancelBusy}
                  aria-label="Cancel transcription"
                >
                  {cancelBusy ? (
                    <LoaderCircle className="transcribe-spin" size={14} />
                  ) : (
                    <X size={15} />
                  )}{' '}
                  Cancel
                </button>
              )}
            </div>
            {job.status === 'completed' && job.result && (
              <>
                <p className="transcript-text">
                  {job.result.transcript || 'The model did not detect speech in this clip.'}
                </p>
                <div className="transcribe-meta">
                  <span>
                    Language <b>{job.result.language ?? 'unknown'}</b>
                  </span>
                  <span>
                    Audio <b>{job.result.durationSeconds?.toFixed(2) ?? '—'} s</b>
                  </span>
                  <span>
                    RTF <b>{job.result.realTimeFactor?.toFixed(2) ?? '—'}×</b>
                  </span>
                  <span>
                    Worker <b>{job.result.workerId ?? 'CPU'}</b>
                  </span>
                </div>
                {job.result.segments?.length ? (
                  <details className="transcribe-segments">
                    <summary>View timestamped segments</summary>
                    {job.result.segments.map((segment, index) => (
                      <p key={`${segment.start}-${index}`}>
                        <time>
                          {segment.start.toFixed(2)}–{segment.end.toFixed(2)}s
                        </time>
                        {segment.text}
                      </p>
                    ))}
                  </details>
                ) : null}
              </>
            )}
            {job.status === 'failed' && (
              <p className="transcribe-error">
                {job.error ?? 'Transcription failed. Check backend logs and retry.'}
              </p>
            )}
            {job.status === 'cancelled' && <p className="transcribe-muted">Request cancelled.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
