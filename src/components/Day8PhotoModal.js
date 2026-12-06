import PhotoGiftModal from './PhotoGiftModal';

const FIRST_PHOTO = require('../../assets/images/day8-first-photo.jpg');

export default function Day8PhotoModal({ visible, onClose }) {
  return (
    <PhotoGiftModal
      visible={visible}
      onClose={onClose}
      photoSource={FIRST_PHOTO}
      dayLabel="Recuerdo del 8 de diciembre"
      title="Nuestra primera foto"
      note="El comienzo de nuestros recuerdos juntos"
      badgeIcon="camera"
      aspectRatio={1.08}
      accessibilityLabel="Nuestra primera foto juntos"
    />
  );
}
