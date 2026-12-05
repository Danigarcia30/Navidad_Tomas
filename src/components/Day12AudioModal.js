import AudioGiftModal from './AudioGiftModal';

const AUDIO_SOURCE = require('../../assets/audio/day12-audio.mp3');

export default function Day12AudioModal({ visible, onClose }) {
  return (
    <AudioGiftModal
      visible={visible}
      onClose={onClose}
      audioSource={AUDIO_SOURCE}
      dayLabel="Regalo del 12 de diciembre"
      title="Para tu mañana"
      subtitle="Escúchalo en el transcurso de la mañana o durante tu desayuno"
      iconName="cafe"
    />
  );
}
