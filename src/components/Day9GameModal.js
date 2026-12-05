import GameGiftModal from './GameGiftModal';

const GAME_URL =
  'https://es.educaplay.com/recursos-educativos/31783093-navidad_y_amor_sopa_de_letras.html';

export default function Day9GameModal({ visible, onClose }) {
  return (
    <GameGiftModal
      visible={visible}
      onClose={onClose}
      gameUrl={GAME_URL}
      dayLabel="Regalo del 9 de diciembre"
      title="Sopa de Letras"
      subtitle="Navidad y Amor — Toca el botón para jugar aquí mismo dentro de la app."
      iconName="game-controller"
    />
  );
}
