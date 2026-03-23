import TextEncryptor from "../../components/TextEncryptor";

const card = {
  background: "var(--color-surface)",
  borderRadius: "1rem",
  border: "1px solid var(--color-border)",
  padding: "1.5rem",
  marginBottom: "2rem",
};

const section = { marginBottom: "2rem" };
const h2 = { fontSize: "1.25rem", fontWeight: "bold" as const, color: "var(--color-text)", marginBottom: "1rem" };
const muted = { color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.6" };
const li = { color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.8" };

export default function Home() {
  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", maxWidth: "900px", margin: "0 auto" }}>
      <header style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-text)", marginBottom: "0.5rem" }}>
          AES Text Encryptor
        </h1>
        <p style={muted}>
          Cifra y descifra texto y archivos con AES-256-GCM y PBKDF2. Privacidad total — nada sale de tu dispositivo.
        </p>
      </header>

      <div style={card}>
        <TextEncryptor />
      </div>

      <div style={card}>
        <div style={section}>
          <h2 style={h2}>Cómo usar / How to use</h2>
          <ol style={{ paddingLeft: "1.5rem" }}>
            <li style={li}><strong>Elige texto o archivo</strong> — Pestaña "Texto" para mensajes, pestaña "Archivo" para cualquier tipo de fichero.</li>
            <li style={li}><strong>Introduce tu contraseña</strong> — El medidor de fortaleza indica si es suficientemente segura. Recuérdala: sin ella los datos son irrecuperables.</li>
            <li style={li}><strong>Cifra o descifra</strong> — Para texto obtendrás una cadena Base64; para archivos se descarga un fichero .enc.</li>
            <li style={li}><strong>Guarda de forma segura</strong> — Copia el texto cifrado o guarda el .enc. Sin la contraseña es completamente ilegible.</li>
          </ol>
        </div>

        <div style={section}>
          <h2 style={h2}>FAQ</h2>
          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Qué es AES-256-GCM?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Un algoritmo de cifrado simétrico de grado militar. AES-256 usa una clave de 256 bits, y GCM (Galois/Counter Mode) también autentica los datos, detectando cualquier manipulación.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Qué es PBKDF2 y por qué se usa?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Transforma tu contraseña en una clave criptográfica aplicando SHA-256 100.000 veces. Hace los ataques de fuerza bruta extremadamente lentos.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Qué pasa si olvido la contraseña?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Los datos son irrecuperables por diseño. Nadie, ni siquiera el creador de la herramienta, puede descifrarlos sin la contraseña correcta.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Funciona para archivos grandes?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Sí. Usa la Web Crypto API nativa del navegador. Para archivos muy grandes puede tardar unos segundos. Se avisa si supera 50 MB.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Es seguro usar esta herramienta?</p>
          <p style={muted}>Sí. Todo ocurre en tu navegador usando la Web Crypto API estándar (la misma que usan los bancos). Ningún dato sale de tu dispositivo. El código es público en GitHub.</p>
        </div>

        <div>
          <h2 style={h2}>📦 Embed on your website</h2>
          <pre style={{ background: "#0a0a0f", borderRadius: "0.5rem", padding: "1rem", fontSize: "0.75rem", color: "var(--color-text-muted)", overflowX: "auto" }}>
{`<iframe
  src="https://miguelacm.es/embed/text-encryptor"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="AES Text Encryptor — miguelacm.es"
  loading="lazy"
></iframe>`}
          </pre>
        </div>
      </div>
    </main>
  );
}
