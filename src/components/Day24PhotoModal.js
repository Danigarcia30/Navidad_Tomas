import PhotoGiftModal from './PhotoGiftModal';

const DAY24_PHOTO = require('../../assets/images/day24-nochebuena.jpg');

export default function Day24PhotoModal({ visible, onClose }) {
  return (
    <PhotoGiftModal
      visible={visible}
      onClose={onClose}
      photoSource={DAY24_PHOTO}
      dayLabel="Regalo del 24 de diciembre"
      title="¡Ya casi es Navidad!"
      note="Descansa un poquito, ya falta nada"
      badgeIcon="sparkles"
      aspectRatio={0.86}
      resizeMode="contain"
      accessibilityLabel="Meme de Bugs Bunny el 24 a las 5pm después de haber trabajado todo el día"
    />
  );
}
