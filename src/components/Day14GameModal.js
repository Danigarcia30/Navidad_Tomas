import GameGiftModal from './GameGiftModal';

const GAME_URL = 'https://es.educaplay.com/juego/31783286-que_ser.html';

export default function Day14GameModal({ visible, onClose }) {
  return (
    <GameGiftModal
      visible={visible}
      onClose={onClose}
      gameUrl={GAME_URL}
      dayLabel="Regalo del 14 de diciembre"
      title="¿Qué será?"
      subtitle="Toca el botón para jugar aquí mismo dentro de la app."
      iconName="help-circle"
    />
  );
}
