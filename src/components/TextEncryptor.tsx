"use client";

import { useState, useCallback, useRef } from "react";
import {
  FiLock,
  FiUnlock,
  FiCopy,
  FiCheck,
  FiUpload,
  FiDownload,
  FiEye,
  FiEyeOff,
  FiInfo,
} from "react-icons/fi";
import { MdEnhancedEncryption } from "react-icons/md";

interface Props {
  locale?: string;
}

// ─── Crypto helpers ──────────────────────────────────────────────────────────

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptBytes(
  data: Uint8Array<ArrayBuffer>,
  password: string
): Promise<Uint8Array<ArrayBuffer>> {
  const salt = crypto.getRandomValues(new Uint8Array(16)) as Uint8Array<ArrayBuffer>;
  const iv = crypto.getRandomValues(new Uint8Array(12)) as Uint8Array<ArrayBuffer>;
  const key = await deriveKey(password, salt);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );
  const ciphertext = new Uint8Array(cipherBuf);
  const result = new Uint8Array(salt.length + iv.length + ciphertext.length);
  result.set(salt, 0);
  result.set(iv, salt.length);
  result.set(ciphertext, salt.length + iv.length);
  return result;
}

async function decryptBytes(
  data: Uint8Array<ArrayBuffer>,
  password: string
): Promise<Uint8Array<ArrayBuffer>> {
  const salt = data.slice(0, 16) as Uint8Array<ArrayBuffer>;
  const iv = data.slice(16, 28) as Uint8Array<ArrayBuffer>;
  const ciphertext = data.slice(28) as Uint8Array<ArrayBuffer>;
  const key = await deriveKey(password, salt);
  const plainBuf = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );
  return new Uint8Array(plainBuf);
}

function uint8ToBase64(bytes: Uint8Array<ArrayBuffer>): string {
  const CHUNK = 8192;
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// ─── Password strength ───────────────────────────────────────────────────────

function getStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const strengthColor: Record<number, string> = {
  0: "bg-red-500",
  1: "bg-red-500",
  2: "bg-orange-500",
  3: "bg-yellow-400",
  4: "bg-green-500",
};

const strengthLabelEs: Record<number, string> = {
  0: "Muy débil",
  1: "Débil",
  2: "Regular",
  3: "Fuerte",
  4: "Muy fuerte",
};

const strengthLabelEn: Record<number, string> = {
  0: "Very weak",
  1: "Weak",
  2: "Fair",
  3: "Strong",
  4: "Very strong",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TextEncryptor({ locale = "es" }: Props) {
  const isEs = locale === "es";

  // Tab
  const [tab, setTab] = useState<"text" | "file">("text");

  // Text tab state
  const [plaintext, setPlaintext] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [textPassword, setTextPassword] = useState("");
  const [textError, setTextError] = useState("");
  const [textLoading, setTextLoading] = useState<"enc" | "dec" | null>(null);
  const [showTextPass, setShowTextPass] = useState(false);
  const [copied, setCopied] = useState(false);

  // File tab state
  const [file, setFile] = useState<File | null>(null);
  const [filePassword, setFilePassword] = useState("");
  const [fileError, setFileError] = useState("");
  const [fileLoading, setFileLoading] = useState(false);
  const [showFilePass, setShowFilePass] = useState(false);

  // UI
  const [showTechPanel, setShowTechPanel] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Text encrypt ──
  const handleEncryptText = useCallback(async () => {
    setTextError("");
    if (!plaintext.trim()) return;
    if (!textPassword) {
      setTextError(
        isEs
          ? "Introduce una contraseña."
          : "Please enter a password."
      );
      return;
    }
    setTextLoading("enc");
    try {
      const enc = new TextEncoder();
      const bytes = enc.encode(plaintext);
      const encrypted = await encryptBytes(bytes, textPassword);
      setCiphertext(uint8ToBase64(encrypted));
    } catch {
      setTextError(
        isEs
          ? "Error al cifrar. Inténtalo de nuevo."
          : "Encryption failed. Please try again."
      );
    } finally {
      setTextLoading(null);
    }
  }, [plaintext, textPassword, isEs]);

  // ── Text decrypt ──
  const handleDecryptText = useCallback(async () => {
    setTextError("");
    if (!ciphertext.trim()) return;
    if (!textPassword) {
      setTextError(
        isEs ? "Introduce una contraseña." : "Please enter a password."
      );
      return;
    }
    setTextLoading("dec");
    try {
      const bytes = base64ToUint8(ciphertext.trim());
      const decrypted = await decryptBytes(bytes, textPassword);
      const dec = new TextDecoder();
      setPlaintext(dec.decode(decrypted));
    } catch (err) {
      if (err instanceof DOMException) {
        setTextError(
          isEs
            ? "Contraseña incorrecta o datos corruptos."
            : "Incorrect password or corrupted data."
        );
      } else {
        setTextError(
          isEs
            ? "Error al descifrar. Verifica los datos."
            : "Decryption failed. Check the data."
        );
      }
    } finally {
      setTextLoading(null);
    }
  }, [ciphertext, textPassword, isEs]);

  // ── Copy ciphertext ──
  const handleCopy = useCallback(async () => {
    if (!ciphertext) return;
    await navigator.clipboard.writeText(ciphertext);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [ciphertext]);

  // ── File drag & drop ──
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) {
        setFile(dropped);
        setFileError("");
      }
    },
    []
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0] ?? null;
      if (selected) {
        setFile(selected);
        setFileError("");
      }
    },
    []
  );

  // ── File encrypt ──
  const handleEncryptFile = useCallback(async () => {
    if (!file) return;
    if (!filePassword) {
      setFileError(
        isEs ? "Introduce una contraseña." : "Please enter a password."
      );
      return;
    }
    setFileError("");
    setFileLoading(true);
    try {
      const buffer = await file.arrayBuffer() as ArrayBuffer;
      const data = new Uint8Array(buffer) as Uint8Array<ArrayBuffer>;
      const encrypted = await encryptBytes(data, filePassword);
      const blob = new Blob([encrypted], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name}.enc`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setFileError(
        isEs
          ? "Error al cifrar el archivo."
          : "Failed to encrypt the file."
      );
    } finally {
      setFileLoading(false);
    }
  }, [file, filePassword, isEs]);

  // ── File decrypt ──
  const handleDecryptFile = useCallback(async () => {
    if (!file) return;
    if (!file.name.endsWith(".enc")) {
      setFileError(
        isEs
          ? "El archivo debe tener extensión .enc"
          : "File must have .enc extension"
      );
      return;
    }
    if (!filePassword) {
      setFileError(
        isEs ? "Introduce una contraseña." : "Please enter a password."
      );
      return;
    }
    setFileError("");
    setFileLoading(true);
    try {
      const buffer = await file.arrayBuffer() as ArrayBuffer;
      const data = new Uint8Array(buffer) as Uint8Array<ArrayBuffer>;
      const decrypted = await decryptBytes(data, filePassword);
      const originalName = file.name.replace(/\.enc$/, "");
      const blob = new Blob([decrypted], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = originalName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      if (err instanceof DOMException) {
        setFileError(
          isEs
            ? "Contraseña incorrecta o datos corruptos."
            : "Incorrect password or corrupted data."
        );
      } else {
        setFileError(
          isEs
            ? "Error al descifrar el archivo."
            : "Failed to decrypt the file."
        );
      }
    } finally {
      setFileLoading(false);
    }
  }, [file, filePassword, isEs]);

  const textStrength = getStrength(textPassword);
  const fileStrength = getStrength(filePassword);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <MdEnhancedEncryption className="text-primary text-3xl flex-shrink-0" />
        <div>
          <h2 className="text-xl font-bold text-white leading-tight">
            {isEs ? "Cifrador de Texto y Archivos" : "Text & File Encryptor"}
          </h2>
          <p className="text-sm text-text-muted">
            AES-256-GCM · PBKDF2 ·{" "}
            {isEs ? "100% en el navegador" : "100% in browser"}
          </p>
        </div>
      </div>

      {/* Warning banner */}
      <div className="flex items-start gap-2 rounded-lg border border-yellow-600/40 bg-yellow-900/20 px-4 py-3 text-sm text-yellow-300">
        <span className="mt-0.5 flex-shrink-0">⚠</span>
        <span>
          {isEs
            ? "Sin la contraseña correcta, los datos son irrecuperables."
            : "Without the correct password, data is unrecoverable."}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex rounded-lg bg-surface/60 p-1 gap-1">
        <button
          onClick={() => setTab("text")}
          className={`flex-1 rounded-md py-2 px-4 text-sm font-medium transition-colors ${
            tab === "text"
              ? "bg-primary text-white shadow"
              : "text-text-muted hover:text-white"
          }`}
        >
          {isEs ? "Texto / Text" : "Text / Texto"}
        </button>
        <button
          onClick={() => setTab("file")}
          className={`flex-1 rounded-md py-2 px-4 text-sm font-medium transition-colors ${
            tab === "file"
              ? "bg-primary text-white shadow"
              : "text-text-muted hover:text-white"
          }`}
        >
          {isEs ? "Archivo / File" : "File / Archivo"}
        </button>
      </div>

      {/* ── TAB: TEXT ── */}
      {tab === "text" && (
        <div className="space-y-4">
          {/* Plaintext */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-muted">
              {isEs ? "Texto plano" : "Plaintext"}
            </label>
            <textarea
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              placeholder={
                isEs
                  ? "Escribe o pega tu texto aquí..."
                  : "Type or paste your text here..."
              }
              rows={5}
              className="w-full rounded-lg border border-border/40 bg-surface/80 px-3 py-2 text-sm text-white placeholder-text-muted/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-y"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-muted">
              {isEs ? "Contraseña" : "Password"}
            </label>
            <div className="relative">
              <input
                type={showTextPass ? "text" : "password"}
                value={textPassword}
                onChange={(e) => setTextPassword(e.target.value)}
                placeholder={
                  isEs ? "Contraseña de cifrado" : "Encryption password"
                }
                className="w-full rounded-lg border border-border/40 bg-surface/80 px-3 py-2 pr-10 text-sm text-white placeholder-text-muted/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowTextPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                aria-label={showTextPass ? "Hide password" : "Show password"}
              >
                {showTextPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>

            {/* Strength meter */}
            {textPassword.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        i < textStrength
                          ? strengthColor[textStrength]
                          : "bg-border/40"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-text-muted">
                  {isEs
                    ? strengthLabelEs[textStrength]
                    : strengthLabelEn[textStrength]}
                </p>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleEncryptText}
              disabled={textLoading !== null || !plaintext.trim()}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {textLoading === "enc" ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEs ? "Cifrando..." : "Encrypting..."}
                </>
              ) : (
                <>
                  <FiLock size={15} />
                  {isEs ? "Cifrar" : "Encrypt"}
                </>
              )}
            </button>
            <button
              onClick={handleDecryptText}
              disabled={textLoading !== null || !ciphertext.trim()}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-surface/60 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-surface/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {textLoading === "dec" ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEs ? "Descifrando..." : "Decrypting..."}
                </>
              ) : (
                <>
                  <FiUnlock size={15} />
                  {isEs ? "Descifrar" : "Decrypt"}
                </>
              )}
            </button>
          </div>

          {/* Error */}
          {textError && (
            <p className="rounded-lg border border-red-600/40 bg-red-900/20 px-3 py-2 text-sm text-red-400">
              {textError}
            </p>
          )}

          {/* Output */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-text-muted">
                {isEs ? "Texto cifrado (Base64)" : "Ciphertext (Base64)"}
              </label>
              <button
                onClick={handleCopy}
                disabled={!ciphertext}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:bg-surface/60 hover:text-white disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <FiCheck size={13} className="text-green-400" />
                    {isEs ? "Copiado" : "Copied"}
                  </>
                ) : (
                  <>
                    <FiCopy size={13} />
                    {isEs ? "Copiar" : "Copy"}
                  </>
                )}
              </button>
            </div>
            <textarea
              value={ciphertext}
              onChange={(e) => setCiphertext(e.target.value)}
              placeholder={
                isEs
                  ? "El resultado aparecerá aquí. También puedes pegar texto cifrado para descifrarlo."
                  : "Result will appear here. You can also paste ciphertext here to decrypt it."
              }
              rows={5}
              className="w-full rounded-lg border border-border/40 bg-surface/40 px-3 py-2 text-sm text-white placeholder-text-muted/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-y font-mono"
            />
            <p className="mt-1 text-xs text-text-muted/60">
              {isEs
                ? "Cifra arriba → aparece aquí. O pega tu texto cifrado aquí → pulsa Descifrar."
                : "Encrypt above → appears here. Or paste your ciphertext here → click Decrypt."}
            </p>
          </div>
        </div>
      )}

      {/* ── TAB: FILE ── */}
      {tab === "file" && (
        <div className="space-y-4">
          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 transition-colors ${
              isDragging
                ? "border-primary bg-primary/10"
                : "border-border/40 bg-surface/40 hover:border-border/60"
            }`}
          >
            <FiUpload
              size={28}
              className={isDragging ? "text-primary" : "text-text-muted/60"}
            />
            {file ? (
              <div className="text-center">
                <p className="text-sm font-medium text-white break-all">
                  {file.name}
                </p>
                <p className="text-xs text-text-muted mt-0.5">
                  {formatBytes(file.size)}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-sm text-text-muted">
                  {isEs
                    ? "Arrastra un archivo o haz clic"
                    : "Drop a file or click to select"}
                </p>
                <p className="text-xs text-text-muted/60 mt-0.5">
                  {isEs
                    ? "Cualquier tipo de archivo"
                    : "Any file type accepted"}
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {/* Large file warning */}
          {file && file.size > 50 * 1024 * 1024 && (
            <p className="rounded-lg border border-orange-600/40 bg-orange-900/20 px-3 py-2 text-sm text-orange-400">
              {isEs
                ? `⚠ Archivo grande (${formatBytes(file.size)}). El proceso puede tardar.`
                : `⚠ Large file (${formatBytes(file.size)}). Processing may take a while.`}
            </p>
          )}

          {/* File password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-muted">
              {isEs ? "Contraseña" : "Password"}
            </label>
            <div className="relative">
              <input
                type={showFilePass ? "text" : "password"}
                value={filePassword}
                onChange={(e) => setFilePassword(e.target.value)}
                placeholder={
                  isEs ? "Contraseña de cifrado" : "Encryption password"
                }
                className="w-full rounded-lg border border-border/40 bg-surface/80 px-3 py-2 pr-10 text-sm text-white placeholder-text-muted/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowFilePass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                aria-label={showFilePass ? "Hide password" : "Show password"}
              >
                {showFilePass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>

            {/* Strength meter */}
            {filePassword.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        i < fileStrength
                          ? strengthColor[fileStrength]
                          : "bg-border/40"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-text-muted">
                  {isEs
                    ? strengthLabelEs[fileStrength]
                    : strengthLabelEn[fileStrength]}
                </p>
              </div>
            )}
          </div>

          {/* File action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleEncryptFile}
              disabled={fileLoading || !file}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {fileLoading ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEs ? "Procesando..." : "Processing..."}
                </>
              ) : (
                <>
                  <FiLock size={15} />
                  {isEs ? "Cifrar archivo" : "Encrypt file"}
                </>
              )}
            </button>
            <button
              onClick={handleDecryptFile}
              disabled={fileLoading || !file || !file.name.endsWith(".enc")}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-surface/60 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-surface/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {fileLoading ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEs ? "Procesando..." : "Processing..."}
                </>
              ) : (
                <>
                  <FiDownload size={15} />
                  {isEs ? "Descifrar archivo" : "Decrypt file"}
                </>
              )}
            </button>
          </div>

          {file && !file.name.endsWith(".enc") && (
            <p className="text-xs text-text-muted/60">
              {isEs
                ? "Para descifrar, selecciona un archivo con extensión .enc"
                : "To decrypt, select a file with .enc extension"}
            </p>
          )}

          {/* File loading progress */}
          {fileLoading && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/10 px-4 py-3">
              <span className="inline-block h-5 w-5 flex-shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <span className="text-sm text-primary/80">
                {isEs
                  ? "Procesando archivo con AES-256-GCM..."
                  : "Processing file with AES-256-GCM..."}
              </span>
            </div>
          )}

          {/* File error */}
          {fileError && (
            <p className="rounded-lg border border-red-600/40 bg-red-900/20 px-3 py-2 text-sm text-red-400">
              {fileError}
            </p>
          )}
        </div>
      )}

      {/* ── Technical info panel ── */}
      <div className="rounded-lg border border-border/40 bg-surface/40">
        <button
          onClick={() => setShowTechPanel((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm text-text-muted hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2 font-medium">
            <FiInfo size={15} />
            {isEs ? "Detalles técnicos" : "Technical details"}
          </span>
          <span
            className={`transition-transform duration-200 ${
              showTechPanel ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </button>

        {showTechPanel && (
          <div className="border-t border-border/40 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {[
                [
                  isEs ? "Algoritmo" : "Algorithm",
                  "AES-256-GCM",
                ],
                [
                  isEs ? "Derivación de clave" : "Key derivation",
                  "PBKDF2",
                ],
                [
                  isEs ? "Iteraciones" : "Iterations",
                  "100,000",
                ],
                ["Hash", "SHA-256"],
                ["Salt", isEs ? "128-bit aleatorio" : "128-bit random"],
                ["IV / Nonce", isEs ? "96-bit aleatorio" : "96-bit random"],
                [isEs ? "Longitud de clave" : "Key length", "256-bit"],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <span className="text-xs text-text-muted/60">{label}</span>
                  <span className="font-mono text-xs text-primary/80">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-text-muted border-t border-border/40 pt-3">
              🔒{" "}
              {isEs
                ? "100% en el navegador. Nada sale de tu dispositivo."
                : "100% in browser. Nothing leaves your device."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
