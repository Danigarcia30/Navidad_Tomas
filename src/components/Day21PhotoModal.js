import PhotoGiftModal from './PhotoGiftModal';

const MONDAY_PHOTO = require('../../assets/images/day21-monday.jpg');

export default function Day21PhotoModal({ visible, onClose }) {
  return (
    <PhotoGiftModal
      visible={visible}
      onClose={onClose}
      photoSource={MONDAY_PHOTO}
      dayLabel="Regalo del 21 de diciembre"
      title="Odio lo lune"
      note="¡Ánimo con este lunes, tú puedes!"
      badgeIcon="cafe"
      aspectRatio={0.95}
      accessibilityLabel="Gato con sombrero diciendo Odio lo lune"
    />
  );
}
