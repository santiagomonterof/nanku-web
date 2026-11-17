import { hostname, networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Probar desde el teléfono (http://<IP-de-este-equipo>:3000):
// en desarrollo, Next.js solo acepta por defecto conexiones que vengan de "localhost".
// Si se entra por la IP de la red, rechaza la conexión de desarrollo, el JavaScript
// nunca arranca y la página se queda en la pantalla de carga café.
// Por eso se autorizan las direcciones de red local de este mismo equipo y su nombre
// (p. ej. "mi-mac.local"). Se calculan al iniciar `npm run dev`: si la IP cambia, basta reiniciarlo.
// Solo afecta al servidor de desarrollo; en producción no aplica.
const lanAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const machineName = hostname().toLowerCase();
const machineNames = machineName.endsWith(".local") ? [machineName] : [machineName, `${machineName}.local`];

const nextConfig: NextConfig = {
  allowedDevOrigins: [...lanAddresses, ...machineNames],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
  },
};

export default nextConfig;
