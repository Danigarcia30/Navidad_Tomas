import AudioGiftModal from './AudioGiftModal';

const AUDIO_SOURCE = require('../../assets/audio/day19-song.mp3');

export default function Day19AudioModal({ visible, onClose }) {
  return (
    <AudioGiftModal
      visible={visible}
      onClose={onClose}
      audioSource={AUDIO_SOURCE}
      dayLabel="Regalo del 19 de diciembre"
      title="Sábado de este rolón"
      subtitle="Dale play y disfruta esta canción"
      iconName="disc"
    />
  );
}
