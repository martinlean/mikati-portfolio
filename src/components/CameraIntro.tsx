/**
 * <CameraIntro/> — reservado para a abertura animada da Home.
 *
 * animação da câmera entra aqui
 *
 * Contrato para quem implementar (outra frente):
 * - Componente client ("use client") se precisar de JS; carregar biblioteca de motion só aqui (import dinâmico).
 * - Respeitar prefers-reduced-motion: com movimento reduzido, mostrar o quadro final estático.
 * - Nunca tocar áudio sozinho; vídeo com playsInline e poster.
 * - Não bloquear o conteúdo nem o h1 da seção #intro (o texto continua legível sem a animação).
 * - Usar a marca a partir dos PNGs de /public/brand (sem redesenhar).
 */
export function CameraIntro() {
  return null;
}
